import { NextResponse } from "next/server";
import { z } from "zod";
import { computeClientMargins, DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "@/lib/demo-data";
import { buildVerifiedDisbursementBatch } from "@/lib/integrations";
import { DEFAULT_AGENCY_RULES, runWeeklyPayoutAudit } from "@/lib/payout-engine";

const PayoutAuditRequestSchema = z.object({
  periodLabel: z.string().min(2).default("Week 49 · Dec 2 - Dec 8, 2026"),
  approveSofiaDraft: z.boolean().default(false),
  devonW9Submitted: z.boolean().default(false),
  approveBatchForWise: z.boolean().default(false),
  rules: z
    .object({
      gateFirstPayoutOnTaxForm: z.boolean().optional(),
      federal1099ThresholdCents: z.number().int().min(10_000).max(1_000_000).optional(),
      stateTaxThresholdCents: z.number().int().min(10_000).max(500_000).optional(),
      attributionWindowDays: z.union([z.literal(7), z.literal(14), z.literal(30)]).optional(),
      streakTargetDays: z.number().int().min(7).max(31).optional(),
      streakBonusCents: z.number().int().min(0).max(200_000).optional(),
      excludeUnder1kViewsFromEcpm: z.boolean().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => ({}));
    const parsed = PayoutAuditRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid audit request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const creators = DEMO_CREATOR_ROSTER.map((creator) => {
      if (creator.id === "cr-sofia" && parsed.data.approveSofiaDraft) {
        return {
          ...creator,
          streakDays: 20,
          videos: creator.videos.map((v) =>
            v.id === "sof-5"
              ? {
                  ...v,
                  qaStatus: "approved" as const,
                  views: 14_200,
                  views4hDelta: 2_100,
                  likes: 740,
                  comments: 28,
                  shares: 19,
                }
              : v
          ),
        };
      }
      if (creator.id === "cr-devon" && parsed.data.devonW9Submitted) {
        return { ...creator, w9Status: "verified" as const, taxFormType: "w9" as const };
      }
      return creator;
    });

    const summary = runWeeklyPayoutAudit({
      periodLabel: parsed.data.periodLabel,
      creators,
      rules: { ...DEFAULT_AGENCY_RULES, ...(parsed.data.rules ?? {}) },
      rosterScaleMultiplier: ROSTER_SCALE_META,
    });

    const clientMargins = computeClientMargins(summary.creators);
    const disbursement = parsed.data.approveBatchForWise
      ? buildVerifiedDisbursementBatch(summary.creators)
      : null;

    return NextResponse.json({
      ok: true,
      auditedAt: new Date().toISOString(),
      summary,
      clientMargins,
      disbursement: disbursement
        ? {
            ...disbursement,
            totalRosterVerifiedCents: summary.verifiedReadyCents,
            rail: "Dots Payouts + Wise Draft Batch",
            mode: process.env.WISE_API_TOKEN || process.env.DOTS_API_KEY ? "live" : "sandbox",
          }
        : null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to run payout audit" },
      { status: 500 }
    );
  }
}
