import { NextResponse } from "next/server";
import { z } from "zod";
import {
  logSubmissionToAirtable,
  sendDiscordQaMessage,
  type AirtableSubmissionPayload,
} from "@/lib/integrations";
import { computeLedgerIdempotencyKey } from "@/lib/payout-engine";
import {
  getWebhookDeliveryById,
  insertWebhookDeliveryLog,
  isUuid,
  markWebhookDeliveryReplayed,
  updateLiveSubmissionDecision,
} from "@/lib/submissions-store";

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
        { error: "Invalid webhook request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { provider, action, originalId } = parsed.data;
    const nowIso = new Date().toISOString();

    // Real Retry path: if originalId is a persisted Supabase webhook_deliveries row, re-execute its exact stored payload!
    if (action === "replay" && isUuid(originalId)) {
      const existing = await getWebhookDeliveryById(originalId!);
      if (existing) {
        const storedPayload = (existing.request_payload ?? {}) as Record<string, unknown>;
        const retryKey = computeLedgerIdempotencyKey([
          existing.provider,
          "retry",
          existing.id,
          nowIso,
        ]).slice(0, 16);

        const baseEventType = existing.event_type.replace(/(\.retry)+$/, "");

        if (existing.provider === "discord") {
          const discordPayload = {
            channelName: String(storedPayload.channelName || "#submissions"),
            creatorHandle: String(storedPayload.creatorHandle || "@creator"),
            clipTitle: String(storedPayload.clipTitle || "QA Clip"),
            actionLabel: storedPayload.actionLabel ? String(storedPayload.actionLabel) : "RETRY",
            message: String(storedPayload.message || existing.payload_summary),
          };
          const res = await sendDiscordQaMessage(discordPayload);
          const delivery = await insertWebhookDeliveryLog({
            submissionId: existing.submission_id,
            provider: "discord",
            eventType: `${baseEventType}.retry`,
            idempotencyKey: retryKey,
            httpStatus: res.httpStatus,
            status: res.ok ? "replayed" : "failed",
            latencyMs: res.latencyMs,
            summary: `[Retry] ${res.summary}`,
            requestPayload: discordPayload,
            responseBody: res.responseBody,
            retriedFromId: existing.id,
          });
          if (res.ok) await markWebhookDeliveryReplayed(existing.id);
          return NextResponse.json({ ok: res.ok, delivery, retriedOriginalId: existing.id });
        }

        if (existing.provider === "airtable") {
          const airtablePayload: AirtableSubmissionPayload = {
            submissionId: String(storedPayload.submissionId || existing.submission_id || existing.id),
            creatorHandle: String(storedPayload.creatorHandle || "@creator"),
            socialHandle: String(storedPayload.socialHandle || "@creator"),
            clientName: String(storedPayload.clientName || "Client Campaign"),
            clipTitle: String(storedPayload.clipTitle || "QA Clip"),
            briefRef: String(storedPayload.briefRef || "Intake Form"),
            videoUrl: String(storedPayload.videoUrl || ""),
            qaStatus: String(storedPayload.qaStatus || "approved"),
            reviewNote: String(storedPayload.reviewNote || existing.payload_summary),
            reviewedAt: nowIso,
            airtableRecordId: storedPayload.airtableRecordId
              ? String(storedPayload.airtableRecordId)
              : null,
          };
          const res = await logSubmissionToAirtable(airtablePayload);
          if (existing.submission_id && res.ok && res.externalRecordId) {
            const safeStatus =
              airtablePayload.qaStatus === "approved" ||
              airtablePayload.qaStatus === "revision_requested" ||
              airtablePayload.qaStatus === "rejected_duplicate"
                ? airtablePayload.qaStatus
                : "approved";
            await updateLiveSubmissionDecision({
              id: existing.submission_id,
              qaStatus: safeStatus,
              reviewNote: airtablePayload.reviewNote,
              airtableRecordId: res.externalRecordId,
            });
          }
          const delivery = await insertWebhookDeliveryLog({
            submissionId: existing.submission_id,
            provider: "airtable",
            eventType: `${baseEventType}.retry`,
            idempotencyKey: retryKey,
            httpStatus: res.httpStatus,
            status: res.ok ? "replayed" : "failed",
            latencyMs: res.latencyMs,
            summary: `[Retry] ${res.summary}`,
            requestPayload: airtablePayload as unknown as Record<string, unknown>,
            responseBody: res.responseBody,
            retriedFromId: existing.id,
          });
          if (res.ok) await markWebhookDeliveryReplayed(existing.id);
          return NextResponse.json({ ok: res.ok, delivery, retriedOriginalId: existing.id });
        }
      }
    }

    // Live Test Event for Discord / Airtable when clicking "Send Test Event" in Connections & Rules
    const idempotencyKey = computeLedgerIdempotencyKey([
      provider,
      action,
      originalId ?? nowIso,
    ]).slice(0, 16);

    if (provider === "discord") {
      const testPayload = {
        channelName: "#submissions",
        creatorHandle: "@cadence.test",
        clipTitle: "Connection Health Check",
        actionLabel: "TEST",
        message: "Live Discord webhook test from Cadence Ops Connections & Rules.",
      };
      const res = await sendDiscordQaMessage(testPayload);
      const delivery = await insertWebhookDeliveryLog({
        provider: "discord",
        eventType: "connection.test",
        idempotencyKey,
        httpStatus: res.httpStatus,
        status: res.ok ? (action === "replay" ? "replayed" : "delivered") : "failed",
        latencyMs: res.latencyMs,
        summary: res.summary,
        requestPayload: testPayload,
        responseBody: res.responseBody,
      });
      return NextResponse.json({ ok: res.ok, delivery });
    }

    if (provider === "airtable") {
      const testPayload: AirtableSubmissionPayload = {
        submissionId: `test-${Date.now()}`,
        creatorHandle: "@cadence.test",
        socialHandle: "@cadence.test",
        clientName: "Connection Test",
        clipTitle: "Airtable Connection Health Check",
        briefRef: "HEALTH-CHECK",
        videoUrl: "https://creator-ops-control-plane.vercel.app/app",
        qaStatus: "approved",
        reviewNote: "Live Airtable logging check from Cadence Ops Connections & Rules.",
        reviewedAt: nowIso,
      };
      const res = await logSubmissionToAirtable(testPayload);
      const delivery = await insertWebhookDeliveryLog({
        provider: "airtable",
        eventType: "connection.test",
        idempotencyKey,
        httpStatus: res.httpStatus,
        status: res.ok ? (action === "replay" ? "replayed" : "delivered") : "failed",
        latencyMs: res.latencyMs,
        summary: res.summary,
        requestPayload: testPayload as unknown as Record<string, unknown>,
        responseBody: res.responseBody,
      });
      return NextResponse.json({ ok: res.ok, delivery });
    }

    // Sandbox test events for viral_app / dots (outside Option 1 live scope)
    const summaries: Record<"viral_app" | "dots", { eventType: string; summary: string }> = {
      viral_app: {
        eventType: "post.snapshot_recorded",
        summary:
          "Sandbox event: appended 4h metric snapshot for burner handles (viral.app live sync not yet wired).",
      },
      dots: {
        eventType: "payee.tax_form_synced",
        summary:
          "Sandbox event: verified Dots Svix signature & tax status sync (Dots live payout rail not yet wired).",
      },
    };
    const spec = summaries[provider];
    const delivery = await insertWebhookDeliveryLog({
      provider,
      eventType: spec.eventType,
      idempotencyKey,
      httpStatus: 200,
      status: action === "replay" ? "replayed" : "delivered",
      latencyMs: 65,
      summary: spec.summary,
      requestPayload: { provider, action, originalId: originalId ?? null },
    });

    return NextResponse.json({ ok: true, delivery });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to execute webhook action" },
      { status: 500 }
    );
  }
}
