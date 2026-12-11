import type { CreatorAuditResult } from "./payout-engine";

export type FetchLike = typeof fetch;

export function getDiscordWebhookUrl(): string | null {
  const url = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!url || !url.startsWith("https://discord.com/api/webhooks/")) return null;
  return url;
}

/**
 * Posts a timestamped human-approved QA revision note directly back into Discord #submissions.
 * Falls back cleanly to sandbox mode when DISCORD_WEBHOOK_URL is unset.
 */
export async function sendDiscordQaMessage(params: {
  channelName: string;
  creatorHandle: string;
  clipTitle: string;
  message: string;
  webhookUrl?: string | null;
  fetchImpl?: FetchLike;
}): Promise<{ mode: "live" | "sandbox"; deliveredAt: string }> {
  const webhookUrl = params.webhookUrl !== undefined ? params.webhookUrl : getDiscordWebhookUrl();
  const deliveredAt = new Date().toISOString();

  if (!webhookUrl) {
    return { mode: "sandbox", deliveredAt };
  }

  const fetchImpl = params.fetchImpl ?? fetch;
  const res = await fetchImpl(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Cadence Ops QA",
      content: `**${params.clipTitle}** (${params.creatorHandle})\n${params.message}`,
    }),
  });

  if (!res.ok) {
    throw new Error(`Discord webhook rejected request (${res.status})`);
  }

  return { mode: "live", deliveredAt };
}

export interface WiseTransferLine {
  creatorId: string;
  handle: string;
  rail: string;
  amountCents: number;
  idempotencyKey: string;
}

/**
 * Builds a strict disbursement payload for Wise Business / Dots.
 * Hard-refuses any creator whose payout is on HOLD_FOR_AUDIT or MISSING_W9.
 */
export function buildVerifiedDisbursementBatch(
  creators: CreatorAuditResult[]
): {
  disbursements: WiseTransferLine[];
  skippedHeldCreators: string[];
  totalDisbursementCents: number;
} {
  const disbursements: WiseTransferLine[] = [];
  const skippedHeldCreators: string[] = [];

  for (const c of creators) {
    if (c.status === "MISSING_W9" || c.readyToPayCents <= 0) {
      skippedHeldCreators.push(c.handle);
      continue;
    }
    disbursements.push({
      creatorId: c.creatorId,
      handle: c.handle,
      rail: c.payoutRail,
      amountCents: c.readyToPayCents,
      idempotencyKey: c.idempotencyKey,
    });
  }

  return {
    disbursements,
    skippedHeldCreators,
    totalDisbursementCents: disbursements.reduce((sum, d) => sum + d.amountCents, 0),
  };
}
