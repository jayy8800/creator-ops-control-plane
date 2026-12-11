import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "@/lib/demo-data";
import { buildVerifiedDisbursementBatch } from "@/lib/integrations";
import { runWeeklyPayoutAudit } from "@/lib/payout-engine";

const PayoutAuditRequestSchema = z.object({
  periodLabel: z.string().min(2).default("Week 49 · Dec 2 - Dec 8, 2026"),
  approveSofiaDraft: z.boolean().default(false),
  devonW9Submitted: z.boolean().default(false),
  approveBatchForWise: z.boolean().default(false),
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
              ? { ...v, qaStatus: "approved" as const, views: 14_200, likes: 740, comments: 28, shares: 19 }
              : v
          ),
        };
      }
      if (creator.id === "cr-devon" && parsed.data.devonW9Submitted) {
        return { ...creator, w9Status: "verified" as const };
      }
      return creator;
    });

    const summary = runWeeklyPayoutAudit({
      periodLabel: parsed.data.periodLabel,
      creators,
      rosterScaleMultiplier: ROSTER_SCALE_META,
    });

    const disbursement = parsed.data.approveBatchForWise
      ? buildVerifiedDisbursementBatch(summary.creators)
      : null;

    return NextResponse.json({
      ok: true,
      auditedAt: new Date().toISOString(),
      summary,
      disbursement: disbursement
        ? {
            ...disbursement,
            totalRosterVerifiedCents: summary.verifiedReadyCents,
            rail: "Wise Business + Dots Batch CSV / API",
            mode: process.env.WISE_API_TOKEN ? "live" : "sandbox",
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
