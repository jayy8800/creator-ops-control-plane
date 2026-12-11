import OperatorWorkspace from "@/components/OperatorWorkspace";
import {
  buildInitialQaSubmissions,
  computeClientMargins,
  DEMO_CREATOR_ROSTER,
  INITIAL_CONNECTIONS,
  INITIAL_SAMPLE_WATCHLIST,
  INITIAL_SPARK_RADAR,
  INITIAL_WEBHOOK_LOGS,
  ROSTER_SCALE_META,
  type IntegrationConnection,
} from "@/lib/demo-data";
import { runWeeklyPayoutAudit } from "@/lib/payout-engine";
import { fetchLiveSubmissions, fetchLiveWebhookDeliveries } from "@/lib/submissions-store";
import { getIntegrationEnvStatus } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AppWorkspacePage() {
  const envStatus = getIntegrationEnvStatus();
  const [liveSubs, liveWebhooks] = await Promise.all([
    fetchLiveSubmissions(),
    fetchLiveWebhookDeliveries(),
  ]);

  const demoClips = buildInitialQaSubmissions();
  const initialClips =
    liveSubs.clips.length > 0 ? [...liveSubs.clips, ...demoClips] : demoClips;

  const initialWebhookLogs =
    liveWebhooks.logs.length > 0
      ? [...liveWebhooks.logs, ...INITIAL_WEBHOOK_LOGS]
      : INITIAL_WEBHOOK_LOGS;

  const initialConnections: IntegrationConnection[] = INITIAL_CONNECTIONS.map((conn) => {
    if (conn.provider === "discord") {
      return {
        ...conn,
        status: envStatus.discordConfigured ? "connected" : "warning",
        lastEventLabel: liveWebhooks.logs.find((w) => w.provider === "discord")?.timestampLabel ??
          (envStatus.discordConfigured ? "Live webhook ready" : "Sandbox (env unset)"),
        healthNote: envStatus.discordConfigured
          ? "DISCORD_WEBHOOK_URL configured. Approve and Request Fix fire real Discord messages."
          : "Add DISCORD_WEBHOOK_URL in Vercel to fire real messages into your Discord channel.",
      };
    }
    if (conn.provider === "airtable") {
      return {
        ...conn,
        status: envStatus.airtableConfigured ? "connected" : "warning",
        scopeLabel: `Table: ${envStatus.airtableTableName}`,
        lastEventLabel: liveWebhooks.logs.find((w) => w.provider === "airtable")?.timestampLabel ??
          (envStatus.airtableConfigured ? "Live API ready" : "Sandbox (env unset)"),
        healthNote: envStatus.airtableConfigured
          ? `AIRTABLE_API_KEY + AIRTABLE_BASE_ID configured. QA decisions log rows to "${envStatus.airtableTableName}".`
          : "Add AIRTABLE_API_KEY and AIRTABLE_BASE_ID in Vercel to log reviewed clips to Airtable.",
      };
    }
    return conn;
  });

  const initialAudit = runWeeklyPayoutAudit({
    periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
    creators: DEMO_CREATOR_ROSTER,
    rosterScaleMultiplier: ROSTER_SCALE_META,
  });
  const initialMargins = computeClientMargins(initialAudit.creators);

  return (
    <OperatorWorkspace
      initialClips={initialClips}
      initialAudit={initialAudit}
      initialMargins={initialMargins}
      initialSparkRadar={INITIAL_SPARK_RADAR}
      initialWatchlist={INITIAL_SAMPLE_WATCHLIST}
      initialConnections={initialConnections}
      initialWebhookLogs={initialWebhookLogs}
      envStatus={envStatus}
      liveSubmissionCount={liveSubs.clips.length}
      liveDeliveryCount={liveWebhooks.logs.length}
    />
  );
}
