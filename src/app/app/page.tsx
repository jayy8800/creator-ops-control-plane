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
} from "@/lib/demo-data";
import { runWeeklyPayoutAudit } from "@/lib/payout-engine";

export default function AppWorkspacePage() {
  const initialClips = buildInitialQaSubmissions();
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
      initialConnections={INITIAL_CONNECTIONS}
      initialWebhookLogs={INITIAL_WEBHOOK_LOGS}
    />
  );
}
