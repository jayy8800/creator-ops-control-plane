import { describe, expect, it } from "vitest";
import { DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "../demo-data";
import { buildVerifiedDisbursementBatch } from "../integrations";
import {
  calculateEngagementRate,
  calculateMilestoneBonusCents,
  computeLedgerIdempotencyKey,
  formatCents,
  runWeeklyPayoutAudit,
} from "../payout-engine";

describe("Deterministic Creator Payout & Anti-Fraud Audit Engine", () => {
  it("computes accountant-exact Week 49 totals across the 50-creator roster", () => {
    const summary = runWeeklyPayoutAudit({
      periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
      creators: DEMO_CREATOR_ROSTER,
      rosterScaleMultiplier: ROSTER_SCALE_META,
    });

    expect(summary.creatorCount).toBe(50);
    expect(summary.approvedVideoCount).toBe(412);
    expect(summary.totalBatchCents).toBe(1_482_000); // $14,820.00
    expect(summary.verifiedReadyCents).toBe(1_333_000); // $13,330.00
    expect(summary.fraudHeldCents).toBe(85_000); // $850.00
    expect(summary.taxHeldCents).toBe(64_000); // $640.00
    expect(summary.avgClientEcpmCents).toBe(118); // $1.18 eCPM

    expect(
      summary.verifiedReadyCents + summary.fraudHeldCents + summary.taxHeldCents
    ).toBe(summary.totalBatchCents);
  });

  it("sums @sofia.ugc approved videos to exactly $1,420.00 while excluding revision drafts", () => {
    const summary = runWeeklyPayoutAudit({
      periodLabel: "Week 49",
      creators: DEMO_CREATOR_ROSTER,
    });

    const sofia = summary.creators.find((c) => c.handle === "@sofia.ugc");
    expect(sofia).toBeDefined();
    expect(sofia?.readyToPayCents).toBe(142_000);
    expect(formatCents(sofia!.readyToPayCents)).toBe("$1,420.00");
    expect(sofia?.status).toBe("READY");
    expect(sofia?.streakUnlocked).toBe(false); // 19 / 21 days

    const draftClip = sofia?.videos.find((v) => v.videoId === "sof-5");
    expect(draftClip?.qaStatus).toBe("revision_requested");
    expect(draftClip?.totalPayableCents).toBe(0);
  });

  it("auto-holds @maya.creates $850 milestone bonus for suspected bot views (0.04% engagement)", () => {
    const summary = runWeeklyPayoutAudit({
      periodLabel: "Week 49",
      creators: DEMO_CREATOR_ROSTER,
    });

    const maya = summary.creators.find((c) => c.handle === "@maya.creates");
    expect(maya).toBeDefined();
    expect(maya?.status).toBe("HOLD_FOR_AUDIT");
    expect(maya?.fraudHeldCents).toBe(85_000);
    expect(maya?.readyToPayCents).toBe(12_000); // clean base pay preserved
    expect(maya?.verifiedViews).toBe(0); // anomalous views excluded from client eCPM
    expect(maya?.avgEngagementRate).toBeLessThan(0.005);
  });

  it("blocks @devon.ugc full $640 payout when crossing the $600 US 1099 threshold without W-9", () => {
    const summary = runWeeklyPayoutAudit({
      periodLabel: "Week 49",
      creators: DEMO_CREATOR_ROSTER,
    });

    const devon = summary.creators.find((c) => c.handle === "@devon.ugc");
    expect(devon).toBeDefined();
    expect(devon?.status).toBe("MISSING_W9");
    expect(devon?.taxHeldCents).toBe(64_000);
    expect(devon?.readyToPayCents).toBe(0);

    const disbursement = buildVerifiedDisbursementBatch(summary.creators);
    expect(disbursement.skippedHeldCreators).toContain("@devon.ugc");
    expect(disbursement.disbursements.some((d) => d.handle === "@devon.ugc")).toBe(false);
    expect(disbursement.totalDisbursementCents).toBe(
      summary.creators.reduce((sum, c) => sum + c.readyToPayCents, 0)
    );
  });

  it("excludes clips below the 1,000-view floor from milestone payouts", () => {
    expect(calculateMilestoneBonusCents(999)).toEqual({
      cents: 0,
      label: "Below 1,000 view floor (excluded)",
    });
    expect(calculateMilestoneBonusCents(100_000).cents).toBe(50_000);
    expect(calculateEngagementRate({ views: 0, likes: 10, comments: 0, shares: 0 })).toBe(0);
  });

  it("generates deterministic SHA-256 idempotency keys immune to casing or whitespace drift", () => {
    const keyA = computeLedgerIdempotencyKey(["Week 49", "cr-sofia", "sof-1"]);
    const keyB = computeLedgerIdempotencyKey(["  week 49 ", "CR-SOFIA", "SOF-1"]);
    const keyC = computeLedgerIdempotencyKey(["Week 50", "cr-sofia", "sof-1"]);

    expect(keyA).toHaveLength(24);
    expect(keyA).toBe(keyB);
    expect(keyA).not.toBe(keyC);
  });
});
