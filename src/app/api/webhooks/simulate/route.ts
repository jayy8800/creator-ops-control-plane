import { NextResponse } from "next/server";
import { z } from "zod";
import { computeLedgerIdempotencyKey } from "@/lib/payout-engine";

const SimulateWebhookSchema = z.object({
  provider: z.enum(["discord", "airtable", "viral_app", "dots"]),
  action: z.enum(["simulate", "replay"]).default("simulate"),
  originalId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => ({}));
    const parsed = SimulateWebhookSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid webhook simulation request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const now = new Date();
    const timeLabel = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const idempotencyKey = computeLedgerIdempotencyKey([
      parsed.data.provider,
      parsed.data.action,
      parsed.data.originalId ?? now.toISOString(),
    ]).slice(0, 16);

    const summaries: Record<typeof parsed.data.provider, { eventType: string; summary: string }> = {
      discord: {
        eventType: "submission.ingested_r2",
        summary:
          "Archived new #submissions clip from @sofia.macros to r2://cadence-raw/wk49/live_test.mp4 (SHA-256 unique, queued for Pre-QA)",
      },
      airtable: {
        eventType: "webhook.auto_refreshed",
        summary:
          "Refreshed Airtable base webhook expiration (+7d) and fetched 2 updated brief rate cards via cursor",
      },
      viral_app: {
        eventType: "post.snapshot_recorded",
        summary:
          "Appended 4h metric snapshot for 118 burner handles; locked 6 Day-14 attribution windows with zero anomalies",
      },
      dots: {
        eventType: "payee.tax_form_synced",
        summary:
          parsed.data.action === "replay"
            ? "Replayed Svix webhook cleanly: verified tax status sync with zero duplicate ledger rows"
            : "Verified Dots Svix HMAC signature and synced payee W-9/W-8BEN compliance states",
      },
    };

    const spec = summaries[parsed.data.provider];

    return NextResponse.json({
      ok: true,
      delivery: {
        id: `wh-${Date.now()}`,
        provider: parsed.data.provider,
        eventType: spec.eventType,
        idempotencyKey,
        httpStatus: 200,
        status: parsed.data.action === "replay" ? "replayed" : "delivered",
        latencyMs: 94,
        summary: spec.summary,
        timestampLabel: `${timeLabel} EST`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to simulate webhook" },
      { status: 500 }
    );
  }
}
