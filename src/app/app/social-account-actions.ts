"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { payeeForms } from "@/lib/payee-forms";
import { workspace } from "@/lib/session";
import { normalizeHandle, socialPlatform } from "@/lib/social-accounts";
import { linkSocialAccount } from "@/lib/social-account-link";

const add = z.object({
  creatorId: z.string().uuid(),
  platform: socialPlatform,
  handle: z.string().max(512),
}).strict();
const remove = z.object({ accountId: z.string().uuid() }).strict();
const failure = { ok: false, message: "Couldn’t update the handle. Refresh and try again." };

function saved(message: string) {
  revalidatePath("/app", "layout");
  return { ok: true, message };
}

export async function addCreatorHandle(input: z.infer<typeof add>) {
  const context = await workspace();
  const { db, orgId, user } = context;
  const parsed = add.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Choose a platform and enter a valid handle." };
  const { creatorId, platform } = parsed.data;
  const handle = normalizeHandle(platform, parsed.data.handle);
  if (!handle) return { ok: false, message: "Enter a handle without spaces or a profile URL for this platform." };

  const { data: creator, error } = await db.from("creators")
    .select("id,handle,display_name,payout_rail,w9_status")
    .eq("org_id", orgId).eq("owner_user_id", user.id).eq("id", creatorId).maybeSingle();
  if (error || !creator) return failure;

  const result = await linkSocialAccount(db, { orgId, creatorId, platform, handle }, async () => {
    const forms = await payeeForms(context);
    const payee = forms.find(creator);
    if (payee) return payee.id;
    const created = await db.from("legal_payees").insert({
      id: creator.id, org_id: orgId, primary_handle: creator.handle, legal_name: creator.display_name,
      tax_form_type: forms.type(creator), tax_form_status: creator.w9_status,
      ...(creator.payout_rail === "paypal" ? {} : { payout_rail: creator.payout_rail }),
    });
    return created.error ? null : creator.id;
  }, true);
  if (result === "linked") return saved("Handle added.");
  if (result === "already-linked") return { ok: false, message: "That handle is already linked to this creator." };
  if (result === "conflict") return { ok: false, message: "That handle is already linked to another creator." };
  return failure;
}

export async function removeCreatorHandle(input: z.infer<typeof remove>) {
  const { db, orgId } = await workspace();
  const parsed = remove.safeParse(input);
  if (!parsed.success) return failure;
  const { accountId } = parsed.data;
  const { data: account, error } = await db.from("social_accounts").select("creator_id")
    .eq("org_id", orgId).eq("id", accountId).maybeSingle();
  if (error || !account?.creator_id) return failure;

  // The live_posts foreign key checks for references atomically, including concurrent posts.
  const deleted = await db.from("social_accounts").delete()
    .eq("org_id", orgId).eq("id", accountId).eq("creator_id", account.creator_id).select("id").maybeSingle();
  if (!deleted.error) return deleted.data ? saved("Handle removed.") : failure;
  if (deleted.error.code !== "23503") return failure;

  const unlinked = await db.from("social_accounts").update({ creator_id: null })
    .eq("org_id", orgId).eq("id", accountId).eq("creator_id", account.creator_id).select("id").maybeSingle();
  return unlinked.data && !unlinked.error ? saved("Unlinked. Past posts keep this handle.") : failure;
}
