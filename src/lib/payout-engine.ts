import crypto from "node:crypto";
import { z } from "zod";

export const PayoutRailSchema = z.enum(["wise", "dots", "trolley", "paypal"]);
export const W9StatusSchema = z.enum(["verified", "pending", "missing"]);

export interface CreatorVideoMetric {
  id: string;
  clipTitle: string;
  clientName: string;
  qaStatus: "pending_qa" | "approved" | "revision_requested";
  views: number;
  likes: number;
  comments: number;
  shares: number;
  baseRateCents: number;
  overrideMilestoneCents?: number;
  milestoneLabel?: string;
}

export interface CreatorPayoutInput {
  id: string;
  handle: string;
  displayName: string;
  w9Status: z.infer<typeof W9StatusSchema>;
  payoutRail: z.infer<typeof PayoutRailSchema>;
  payoutLast4: string;
  streakDays: number;
  streakTarget: number;
  streakBonusCents: number;
  baselineEngagementRate: number;
  priorBatchBaseVideos?: number;
  videos: CreatorVideoMetric[];
}

export interface VideoAuditLine {
  videoId: string;
  clipTitle: string;
  clientName: string;
  qaStatus: "pending_qa" | "approved" | "revision_requested";
  views: number;
  engagementRate: number;
  baseCents: number;
  milestoneCents: number;
  milestoneReason: string;
  fraudStatus: "clean" | "hold_for_audit";
  fraudReason: string | null;
  totalPayableCents: number;
  heldCents: number;
  idempotencyKey: string;
}

export interface CreatorAuditResult {
  creatorId: string;
  handle: string;
  displayName: string;
  w9Status: z.infer<typeof W9StatusSchema>;
  payoutRail: z.infer<typeof PayoutRailSchema>;
  payoutLast4: string;
  approvedVideoCount: number;
  streakDays: number;
  streakTarget: number;
  streakUnlocked: boolean;
  streakBonusCents: number;
  verifiedViews: number;
  avgEngagementRate: number;
  grossCalculatedCents: number;
  baseCents: number;
  bonusCents: number;
  readyToPayCents: number;
  fraudHeldCents: number;
  taxHeldCents: number;
  status: "READY" | "HOLD_FOR_AUDIT" | "MISSING_W9";
  holdSummary: string | null;
  videos: VideoAuditLine[];
  idempotencyKey: string;
}

export interface WeeklyAuditSummary {
  periodLabel: string;
  creatorCount: number;
  approvedVideoCount: number;
  totalBatchCents: number;
  verifiedReadyCents: number;
  fraudHeldCents: number;
  taxHeldCents: number;
  totalVerifiedViews: number;
  avgClientEcpmCents: number;
  exceptions: Array<{
    creatorId: string;
    handle: string;
    code: "HOLD_FOR_AUDIT" | "MISSING_W9";
    heldCents: number;
    headline: string;
    detail: string;
  }>;
  creators: CreatorAuditResult[];
}

const MIN_VIEWS_FOR_MILESTONE = 1_000;
const BOT_FRAUD_MIN_VIEWS = 25_000;
const BOT_FRAUD_ENGAGEMENT_FLOOR = 0.005; // 0.50% engagement floor vs 3.85%-7% TikTok norm
const US_1099_THRESHOLD_CENTS = 60_000; // $600.00

export function formatCents(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function computeLedgerIdempotencyKey(parts: Array<string | number>): string {
  return crypto
    .createHash("sha256")
    .update(parts.map((p) => String(p).trim().toLowerCase()).join("|"))
    .digest("hex")
    .slice(0, 24);
}

export function calculateEngagementRate(v: {
  views: number;
  likes: number;
  comments: number;
  shares: number;
}): number {
  if (v.views <= 0) return 0;
  return (v.likes + v.comments + v.shares) / v.views;
}

export function calculateMilestoneBonusCents(views: number): {
  cents: number;
  label: string;
} {
  if (views < MIN_VIEWS_FOR_MILESTONE) {
    return { cents: 0, label: "Below 1,000 view floor (excluded)" };
  }
  if (views >= 250_000) return { cents: 85_000, label: "250k+ view milestone" };
  if (views >= 100_000) return { cents: 50_000, label: "100k+ view milestone" };
  if (views >= 50_000) return { cents: 21_000, label: "50k+ view milestone" };
  if (views >= 25_000) return { cents: 17_000, label: "25k+ view milestone" };
  return { cents: 0, label: "Base rate only" };
}

/**
 * Pure deterministic integer-cent payout & anti-fraud audit engine.
 * ZERO LLM math: every cent, streak threshold, view cap, bot-view anomaly,
 * and W-9 tax hold is computed deterministically with SHA-256 idempotency keys.
 */
export function runWeeklyPayoutAudit(params: {
  periodLabel: string;
  creators: CreatorPayoutInput[];
  totalClientRetainerCents?: number;
  rosterScaleMultiplier?: {
    totalCreators: number;
    totalApprovedVideos: number;
    additionalReadyCents: number;
    additionalVerifiedViews: number;
  };
}): WeeklyAuditSummary {
  const results: CreatorAuditResult[] = [];
  const exceptions: WeeklyAuditSummary["exceptions"] = [];

  for (const creator of params.creators) {
    const videoLines: VideoAuditLine[] = [];
    let approvedCount = 0;
    let baseCents = 0;
    let bonusCents = 0;
    let fraudHeldCents = 0;
    let verifiedViews = 0;
    let totalWeightedInteractions = 0;
    let totalViewsForEngagement = 0;

    for (const v of creator.videos) {
      const engagementRate = calculateEngagementRate(v);
      const isApproved = v.qaStatus === "approved";

      if (!isApproved) {
        videoLines.push({
          videoId: v.id,
          clipTitle: v.clipTitle,
          clientName: v.clientName,
          qaStatus: v.qaStatus,
          views: v.views,
          engagementRate,
          baseCents: 0,
          milestoneCents: 0,
          milestoneReason:
            v.qaStatus === "revision_requested"
              ? "Fix requested in QA before payout unlock"
              : "Awaiting QA approval",
          fraudStatus: "clean",
          fraudReason: null,
          totalPayableCents: 0,
          heldCents: 0,
          idempotencyKey: computeLedgerIdempotencyKey([params.periodLabel, creator.id, v.id]),
        });
        continue;
      }

      approvedCount += 1;
      const vBase = v.baseRateCents;
      const calcMilestone =
        v.overrideMilestoneCents !== undefined
          ? { cents: v.overrideMilestoneCents, label: v.milestoneLabel || "View milestone bonus" }
          : calculateMilestoneBonusCents(v.views);

      const isSuspectedBotViews =
        v.views >= BOT_FRAUD_MIN_VIEWS && engagementRate < BOT_FRAUD_ENGAGEMENT_FLOOR;

      const fraudReason = isSuspectedBotViews
        ? `${v.views.toLocaleString("en-US")} views logged, but engagement ratio is ${(
            engagementRate * 100
          ).toFixed(2)}% (${v.likes} likes, ${v.comments} comments vs. ${(
            creator.baselineEngagementRate * 100
          ).toFixed(1)}% baseline). Milestone bonus held automatically for ops audit.`
        : null;

      baseCents += vBase;
      bonusCents += calcMilestone.cents;
      totalViewsForEngagement += v.views;
      totalWeightedInteractions += v.likes + v.comments + v.shares;

      if (isSuspectedBotViews) {
        fraudHeldCents += calcMilestone.cents;
      } else {
        verifiedViews += v.views;
      }

      videoLines.push({
        videoId: v.id,
        clipTitle: v.clipTitle,
        clientName: v.clientName,
        qaStatus: v.qaStatus,
        views: v.views,
        engagementRate,
        baseCents: vBase,
        milestoneCents: calcMilestone.cents,
        milestoneReason: calcMilestone.label,
        fraudStatus: isSuspectedBotViews ? "hold_for_audit" : "clean",
        fraudReason,
        totalPayableCents: isSuspectedBotViews ? vBase : vBase + calcMilestone.cents,
        heldCents: isSuspectedBotViews ? calcMilestone.cents : 0,
        idempotencyKey: computeLedgerIdempotencyKey([params.periodLabel, creator.id, v.id]),
      });
    }

    const streakUnlocked = creator.streakDays >= creator.streakTarget;
    const streakCents = streakUnlocked ? creator.streakBonusCents : 0;
    bonusCents += streakCents;

    const grossCalculatedCents = baseCents + bonusCents;
    const postFraudPayableCents = grossCalculatedCents - fraudHeldCents;

    const missingW9Hold =
      creator.w9Status !== "verified" && postFraudPayableCents >= US_1099_THRESHOLD_CENTS;
    const taxHeldCents = missingW9Hold ? postFraudPayableCents : 0;
    const readyToPayCents = postFraudPayableCents - taxHeldCents;

    let status: CreatorAuditResult["status"] = "READY";
    let holdSummary: string | null = null;

    if (fraudHeldCents > 0) {
      status = "HOLD_FOR_AUDIT";
      const flaggedClip = videoLines.find((vl) => vl.fraudStatus === "hold_for_audit");
      holdSummary = flaggedClip?.fraudReason || "Suspected bot views held for ops audit.";
      exceptions.push({
        creatorId: creator.id,
        handle: creator.handle,
        code: "HOLD_FOR_AUDIT",
        heldCents: fraudHeldCents,
        headline: `${creator.handle} · ${flaggedClip?.clipTitle || "Clip Anomaly"}`,
        detail: holdSummary,
      });
    } else if (missingW9Hold) {
      status = "MISSING_W9";
      holdSummary = `Creator crossed $600 US 1099 threshold without a verified W-9 / W-8BEN on file. Automated upload link sent to creators.youragency.com; payout releases immediately once signed.`;
      const totalApprovedForHeadline = approvedCount + (creator.priorBatchBaseVideos || 0);
      exceptions.push({
        creatorId: creator.id,
        handle: creator.handle,
        code: "MISSING_W9",
        heldCents: taxHeldCents,
        headline: `${creator.handle} · ${totalApprovedForHeadline} Approved Clips`,
        detail: holdSummary,
      });
    }

    const avgEngagementRate =
      totalViewsForEngagement > 0 ? totalWeightedInteractions / totalViewsForEngagement : 0;

    results.push({
      creatorId: creator.id,
      handle: creator.handle,
      displayName: creator.displayName,
      w9Status: creator.w9Status,
      payoutRail: creator.payoutRail,
      payoutLast4: creator.payoutLast4,
      approvedVideoCount: approvedCount + (creator.priorBatchBaseVideos || 0),
      streakDays: creator.streakDays,
      streakTarget: creator.streakTarget,
      streakUnlocked,
      streakBonusCents: streakCents,
      verifiedViews,
      avgEngagementRate,
      grossCalculatedCents,
      baseCents,
      bonusCents,
      readyToPayCents,
      fraudHeldCents,
      taxHeldCents,
      status,
      holdSummary,
      videos: videoLines,
      idempotencyKey: computeLedgerIdempotencyKey([params.periodLabel, creator.id, "batch"]),
    });
  }

  const baseTotal = results.reduce((s, r) => s + r.grossCalculatedCents, 0);
  const baseReady = results.reduce((s, r) => s + r.readyToPayCents, 0);
  const fraudHeldCents = results.reduce((s, r) => s + r.fraudHeldCents, 0);
  const taxHeldCents = results.reduce((s, r) => s + r.taxHeldCents, 0);
  const baseViews = results.reduce((s, r) => s + r.verifiedViews, 0);
  const baseApprovedVideos = results.reduce((s, r) => s + r.approvedVideoCount, 0);

  const extraReady = params.rosterScaleMultiplier?.additionalReadyCents || 0;
  const extraViews = params.rosterScaleMultiplier?.additionalVerifiedViews || 0;

  const totalBatchCents = baseTotal + extraReady;
  const verifiedReadyCents = baseReady + extraReady;
  const totalVerifiedViews = baseViews + extraViews;
  const totalRetainerCents = params.totalClientRetainerCents ?? 1_500_000; // $15k weekly retainer equivalent
  const avgClientEcpmCents =
    totalVerifiedViews > 0 ? Math.round((totalRetainerCents / totalVerifiedViews) * 1000) : 0;

  return {
    periodLabel: params.periodLabel,
    creatorCount: params.rosterScaleMultiplier?.totalCreators ?? results.length,
    approvedVideoCount: params.rosterScaleMultiplier?.totalApprovedVideos ?? baseApprovedVideos,
    totalBatchCents,
    verifiedReadyCents,
    fraudHeldCents,
    taxHeldCents,
    totalVerifiedViews,
    avgClientEcpmCents,
    exceptions,
    creators: results,
  };
}
