import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface IntegrationEnvStatus {
  supabaseConfigured: boolean;
  discordConfigured: boolean;
  airtableConfigured: boolean;
  airtableTableName: string;
}

export function getSupabaseUrl(): string | null {
  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim();
  return url.startsWith("https://") ? url : null;
}

export function getSupabaseServiceRoleKey(): string | null {
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  return key.length > 20 ? key : null;
}

export function getSupabaseKeyRole(): "service_role" | "anon" | "sb_secret" | "unknown" {
  const key = getSupabaseServiceRoleKey();
  if (!key) return "unknown";
  if (key.startsWith("sb_secret_")) return "sb_secret";
  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
        role?: string;
      };
      if (payload.role === "service_role") return "service_role";
      if (payload.role === "anon") return "anon";
    } catch {
      return "unknown";
    }
  }
  return "unknown";
}

export function getIntegrationEnvStatus(): IntegrationEnvStatus {
  const supabaseConfigured = Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
  const discordUrl = (process.env.DISCORD_WEBHOOK_URL ?? "").trim();
  const discordConfigured =
    discordUrl.startsWith("https://discord.com/api/webhooks/") ||
    discordUrl.startsWith("https://discordapp.com/api/webhooks/");
  const airtableKey = (
    process.env.AIRTABLE_API_KEY ??
    process.env.AIRTABLE_TOKEN ??
    ""
  ).trim();
  const airtableBase = (process.env.AIRTABLE_BASE_ID ?? "").trim();
  const airtableTableName = (process.env.AIRTABLE_TABLE_NAME ?? "Submissions").trim() || "Submissions";

  return {
    supabaseConfigured,
    discordConfigured,
    airtableConfigured: Boolean(airtableKey && airtableBase),
    airtableTableName,
  };
}

/**
 * Server-only Supabase admin client (bypasses RLS strictly inside trusted API routes / Server Components).
 * Returns null when env vars are not yet configured so local builds and unconfigured previews never crash.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseServiceRoleKey();
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
