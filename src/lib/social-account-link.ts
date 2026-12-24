import type { SupabaseClient } from "@supabase/supabase-js";
import type { Platform } from "./social-accounts";

type Target = { orgId: string; creatorId: string; platform: Platform; handle: string };

export async function linkSocialAccount(db: SupabaseClient, target: Target,
  getPayeeId: () => Promise<string | null>, claimUnlinked = false) {
  const { orgId, creatorId, platform, handle } = target;
  // Check the normalized handle and the historical @-prefixed representation.
  const lookup = (value: string) => db.from("social_accounts").select("id,creator_id")
    .eq("org_id", orgId).eq("platform", platform)
    .ilike("handle", value.replaceAll("_", "\\_")).maybeSingle();
  const matches = await Promise.all([lookup(handle), lookup("@" + handle)]);
  if (matches.some(result => result.error)) return "failed";
  const accounts = matches.flatMap(result => result.data ? [result.data] : []);
  const existing = accounts.find(row => row.creator_id) ?? accounts[0];
  if (existing?.creator_id) return existing.creator_id === creatorId ? "already-linked" : "conflict";
  if (accounts.length > 1) return "failed";
  // Public onboarding and automatic linking cannot take over existing accounts.
  if (existing && !claimUnlinked) return "conflict";

  const payeeId = await getPayeeId();
  if (!payeeId) return "failed";
  const link = { creator_id: creatorId, legal_payee_id: payeeId, account_owner: "creator" };
  if (existing) {
    const result = await db.from("social_accounts").update(link)
      .eq("org_id", orgId).eq("id", existing.id).is("creator_id", null).select("id").maybeSingle();
    return result.error || !result.data ? "failed" : "linked";
  }
  const result = await db.from("social_accounts").insert({ org_id: orgId, platform, handle, ...link });
  return result.error ? "failed" : "linked";
}
