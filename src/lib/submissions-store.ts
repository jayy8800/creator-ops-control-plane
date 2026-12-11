import { createHash } from "crypto";
import type { DemoSubmissionClip, WebhookDeliveryLogItem } from "./demo-data";
import { getSupabaseAdmin } from "./supabase-admin";
import { evaluateVideoBriefCompliance, VideoQaResultSchema, type VideoQaResult } from "./video-qa";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string | null | undefined): boolean {
  return Boolean(value && UUID_RE.test(value));
}

export interface VideoSubmissionDbRow {
  id: string;
  creator_handle: string | null;
  social_handle: string | null;
  client_name: string | null;
  brief_ref: string | null;
  clip_title: string;
  video_url: string;
  duration_seconds: number;
  qa_status: "pending_qa" | "approved" | "revision_requested" | "rejected_duplicate";
  qa_flags_json: unknown;
  transcript_snippet: string | null;
  video_sha256: string | null;
  airtable_record_id: string | null;
  review_note: string | null;
  reviewed_at: string | null;
  submitted_at: string;
}

export interface WebhookDeliveryDbRow {
  id: string;
  submission_id: string | null;
  provider: "discord" | "airtable" | "viral_app" | "shortimize" | "dots" | "wise";
  event_type: string;
  idempotency_key: string;
  http_status: number;
  status: "delivered" | "failed" | "replayed";
  latency_ms: number;
  payload_summary: string;
  request_payload: Record<string, unknown> | null;
  response_body: string | null;
  next_retry_at: string | null;
  retried_from_id: string | null;
  created_at: string;
}

function formatDuration(sec: number): string {
  const safe = Math.max(1, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatUtcTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toISOString().slice(11, 19)} UTC`;
}

export function mapDbSubmissionToClip(row: VideoSubmissionDbRow): DemoSubmissionClip {
  const creatorHandle = row.creator_handle || "@creator";
  const socialHandle = row.social_handle || creatorHandle;
  const clientName = row.client_name || "Client Campaign";
  const transcript =
    row.transcript_snippet || "Creator submitted clip link via /submit intake form.";

  const parsedQa = VideoQaResultSchema.safeParse(row.qa_flags_json);
  const qaResult: VideoQaResult = parsedQa.success
    ? parsedQa.data
    : evaluateVideoBriefCompliance({
        creatorHandle,
        clientName,
        transcriptSnippet: transcript,
        flaggedTimestamp: "0:12",
        flaggedSeconds: Math.min(12, Math.max(1, row.duration_seconds - 2)),
        hookLandedSeconds: 1.5,
        appScreenVisibleSeconds: 2,
        audioClear: true,
      });

  const firstFlag = qaResult.checks.find((c) => c.status === "flag");
  const flaggedSeconds = firstFlag?.seconds ?? Math.min(10, Math.max(1, row.duration_seconds - 1));
  const flaggedTimestamp = firstFlag?.timestamp ?? formatDuration(flaggedSeconds);

  return {
    id: row.id,
    source: "supabase",
    creatorId: `db-${row.id.slice(0, 8)}`,
    creatorHandle,
    socialHandle,
    clientName,
    briefRef: row.brief_ref || "Intake Form",
    clipTitle: row.clipTitleFallback ?? row.clip_title,
    videoUrl: row.video_url,
    airtableRecordId: row.airtable_record_id,
    reviewNote: row.review_note,
    durationLabel: formatDuration(row.duration_seconds),
    durationSeconds: row.duration_seconds,
    r2ObjectKey: row.video_url,
    videoSha256: row.video_sha256 || createHash("sha256").update(row.video_url).digest("hex").slice(0, 16),
    isDuplicateHash: false,
    firstPassApprovalRate: 94,
    flaggedTimestamp,
    flaggedSeconds,
    transcriptSnippet: transcript,
    qaStatus: row.qa_status,
    baseRateCents: 1000,
    streakText: "Live Intake",
    w9Label: "Live Supabase Row",
    payoutRailLabel: "Dots / Wise",
    qaResult,
  };
}

// Type guard helper for cleaner row access without unused field
declare module "./submissions-store" {
  interface VideoSubmissionDbRow {
    clipTitleFallback?: string;
  }
}

export function mapDbWebhookToLogItem(row: WebhookDeliveryDbRow): WebhookDeliveryLogItem {
  const provider: WebhookDeliveryLogItem["provider"] =
    row.provider === "discord" ||
    row.provider === "airtable" ||
    row.provider === "viral_app" ||
    row.provider === "dots"
      ? row.provider
      : "dots";

  return {
    id: row.id,
    source: "supabase",
    submissionId: row.submission_id,
    provider,
    eventType: row.event_type,
    idempotencyKey: row.idempotency_key,
    httpStatus: row.http_status,
    status: row.status,
    latencyMs: row.latency_ms,
    summary: row.payload_summary,
    timestampLabel: formatUtcTimestamp(row.created_at),
    nextRetryLabel:
      row.status === "failed"
        ? `Failed with HTTP ${row.http_status} · Click Retry to re-send`
        : undefined,
  };
}

export interface CreateSubmissionInput {
  creatorHandle: string;
  socialHandle: string;
  clientName: string;
  briefRef: string;
  clipTitle: string;
  videoUrl: string;
  durationSeconds: number;
  transcriptSnippet: string;
}

export async function insertLiveSubmission(input: CreateSubmissionInput): Promise<{
  ok: boolean;
  error?: string;
  submission?: DemoSubmissionClip;
  duplicateDetected?: boolean;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.",
    };
  }

  const normalizedHandle = input.creatorHandle.startsWith("@")
    ? input.creatorHandle.trim()
    : `@${input.creatorHandle.trim()}`;
  const normalizedSocial = input.socialHandle.trim()
    ? input.socialHandle.trim().startsWith("@")
      ? input.socialHandle.trim()
      : `@${input.socialHandle.trim()}`
    : normalizedHandle;

  const flaggedSeconds = Math.min(14, Math.max(2, Math.floor(input.durationSeconds / 2)));
  const qaResult = evaluateVideoBriefCompliance({
    creatorHandle: normalizedHandle,
    clientName: input.clientName.trim(),
    transcriptSnippet: input.transcriptSnippet.trim(),
    flaggedTimestamp: formatDuration(flaggedSeconds),
    flaggedSeconds,
    hookLandedSeconds: 1.4,
    appScreenVisibleSeconds: 2,
    audioClear: true,
  });

  const videoSha256 = createHash("sha256")
    .update(input.videoUrl.trim().toLowerCase())
    .digest("hex")
    .slice(0, 16);

  // Check if same video URL hash already exists in Supabase
  const { data: existingDup } = await supabase
    .from("video_submissions")
    .select("id, clip_title")
    .eq("video_sha256", videoSha256)
    .limit(1);

  const duplicateDetected = Boolean(existingDup && existingDup.length > 0);
  const idempotencyKey = createHash("sha256")
    .update(`${normalizedHandle}|${input.clipTitle.trim()}|${input.videoUrl.trim()}|${Date.now()}`)
    .digest("hex")
    .slice(0, 24);

  const { data, error } = await supabase
    .from("video_submissions")
    .insert({
      creator_handle: normalizedHandle,
      social_handle: normalizedSocial,
      client_name: input.clientName.trim(),
      brief_ref: input.briefRef.trim() || "Intake Form",
      clip_title: input.clipTitle.trim(),
      video_url: input.videoUrl.trim(),
      duration_seconds: input.durationSeconds,
      qa_status: "pending_qa",
      qa_flags_json: qaResult,
      transcript_snippet: input.transcriptSnippet.trim(),
      video_sha256: videoSha256,
      idempotency_key: idempotencyKey,
    })
    .select(
      "id, creator_handle, social_handle, client_name, brief_ref, clip_title, video_url, duration_seconds, qa_status, qa_flags_json, transcript_snippet, video_sha256, airtable_record_id, review_note, reviewed_at, submitted_at"
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message || "Failed to insert into video_submissions.",
    };
  }

  const clip = mapDbSubmissionToClip(data as VideoSubmissionDbRow);
  if (duplicateDetected && existingDup?.[0]) {
    clip.isDuplicateHash = true;
    clip.duplicateMatchRef = `Matches existing submission "${existingDup[0].clip_title}"`;
  }

  return { ok: true, submission: clip, duplicateDetected };
}

export async function fetchLiveSubmissions(): Promise<{
  connected: boolean;
  clips: DemoSubmissionClip[];
  error?: string;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { connected: false, clips: [] };

  const { data, error } = await supabase
    .from("video_submissions")
    .select(
      "id, creator_handle, social_handle, client_name, brief_ref, clip_title, video_url, duration_seconds, qa_status, qa_flags_json, transcript_snippet, video_sha256, airtable_record_id, review_note, reviewed_at, submitted_at"
    )
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (error) {
    return { connected: true, clips: [], error: error.message };
  }

  const rows = (data ?? []) as VideoSubmissionDbRow[];
  const seenHashes = new Map<string, string>();
  const clips = rows
    .slice()
    .reverse()
    .map((r) => {
      const mapped = mapDbSubmissionToClip(r);
      if (r.video_sha256 && seenHashes.has(r.video_sha256)) {
        mapped.isDuplicateHash = true;
        mapped.duplicateMatchRef = `Matches earlier clip "${seenHashes.get(r.video_sha256)}"`;
      } else if (r.video_sha256) {
        seenHashes.set(r.video_sha256, r.clip_title);
      }
      return mapped;
    })
    .reverse();

  return { connected: true, clips };
}

export async function getLiveSubmissionById(id: string): Promise<VideoSubmissionDbRow | null> {
  if (!isUuid(id)) return null;
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("video_submissions")
    .select(
      "id, creator_handle, social_handle, client_name, brief_ref, clip_title, video_url, duration_seconds, qa_status, qa_flags_json, transcript_snippet, video_sha256, airtable_record_id, review_note, reviewed_at, submitted_at"
    )
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as VideoSubmissionDbRow;
}

export async function updateLiveSubmissionDecision(params: {
  id: string;
  qaStatus: "approved" | "revision_requested" | "rejected_duplicate";
  reviewNote: string;
  airtableRecordId?: string;
}): Promise<{ updated: boolean; error?: string }> {
  if (!isUuid(params.id)) return { updated: false };
  const supabase = getSupabaseAdmin();
  if (!supabase) return { updated: false };

  const patch: Record<string, unknown> = {
    qa_status: params.qaStatus,
    review_note: params.reviewNote,
    reviewed_at: new Date().toISOString(),
  };
  if (params.airtableRecordId) {
    patch.airtable_record_id = params.airtableRecordId;
  }

  const { error } = await supabase
    .from("video_submissions")
    .update(patch)
    .eq("id", params.id);

  if (error) {
    return { updated: false, error: error.message };
  }
  return { updated: true };
}

export async function insertWebhookDeliveryLog(params: {
  submissionId?: string | null;
  provider: "discord" | "airtable" | "viral_app" | "dots";
  eventType: string;
  idempotencyKey: string;
  httpStatus: number;
  status: "delivered" | "failed" | "replayed";
  latencyMs: number;
  summary: string;
  requestPayload: Record<string, unknown>;
  responseBody?: string;
  retriedFromId?: string | null;
}): Promise<WebhookDeliveryLogItem> {
  const nowIso = new Date().toISOString();
  const fallbackItem: WebhookDeliveryLogItem = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: "demo",
    submissionId: params.submissionId ?? null,
    provider: params.provider,
    eventType: params.eventType,
    idempotencyKey: params.idempotencyKey,
    httpStatus: params.httpStatus,
    status: params.status,
    latencyMs: params.latencyMs,
    summary: params.summary,
    timestampLabel: formatUtcTimestamp(nowIso),
    nextRetryLabel:
      params.status === "failed"
        ? `Failed with HTTP ${params.httpStatus} · Click Retry to re-send`
        : undefined,
  };

  const supabase = getSupabaseAdmin();
  if (!supabase) return fallbackItem;

  const { data, error } = await supabase
    .from("webhook_deliveries")
    .insert({
      submission_id: isUuid(params.submissionId) ? params.submissionId : null,
      provider: params.provider,
      event_type: params.eventType,
      idempotency_key: params.idempotencyKey,
      http_status: params.httpStatus,
      status: params.status,
      latency_ms: params.latencyMs,
      payload_summary: params.summary,
      request_payload: params.requestPayload,
      response_body: params.responseBody ?? null,
      retried_from_id: isUuid(params.retriedFromId) ? params.retriedFromId : null,
    })
    .select(
      "id, submission_id, provider, event_type, idempotency_key, http_status, status, latency_ms, payload_summary, request_payload, response_body, next_retry_at, retried_from_id, created_at"
    )
    .single();

  if (error || !data) {
    return fallbackItem;
  }

  return mapDbWebhookToLogItem(data as WebhookDeliveryDbRow);
}

export async function fetchLiveWebhookDeliveries(): Promise<{
  connected: boolean;
  logs: WebhookDeliveryLogItem[];
  error?: string;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { connected: false, logs: [] };

  const { data, error } = await supabase
    .from("webhook_deliveries")
    .select(
      "id, submission_id, provider, event_type, idempotency_key, http_status, status, latency_ms, payload_summary, request_payload, response_body, next_retry_at, retried_from_id, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) {
    return { connected: true, logs: [], error: error.message };
  }

  const rows = (data ?? []) as WebhookDeliveryDbRow[];
  return {
    connected: true,
    logs: rows.map(mapDbWebhookToLogItem),
  };
}

export async function getWebhookDeliveryById(id: string): Promise<WebhookDeliveryDbRow | null> {
  if (!isUuid(id)) return null;
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("webhook_deliveries")
    .select(
      "id, submission_id, provider, event_type, idempotency_key, http_status, status, latency_ms, payload_summary, request_payload, response_body, next_retry_at, retried_from_id, created_at"
    )
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as WebhookDeliveryDbRow;
}

export async function markWebhookDeliveryReplayed(id: string): Promise<void> {
  if (!isUuid(id)) return;
  const supabase = getSupabaseAdmin();
  if (!supabase) return;

  await supabase
    .from("webhook_deliveries")
    .update({ status: "replayed", next_retry_at: null })
    .eq("id", id);
}
