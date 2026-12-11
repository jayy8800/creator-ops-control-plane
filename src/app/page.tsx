import CreatorOpsApp from "@/components/CreatorOpsApp";
import {
  buildInitialQaSubmissions,
  DEMO_CREATOR_ROSTER,
  ROSTER_SCALE_META,
} from "@/lib/demo-data";
import { runWeeklyPayoutAudit } from "@/lib/payout-engine";

export default function HomePage() {
  const initialClips = buildInitialQaSubmissions();
  const initialAudit = runWeeklyPayoutAudit({
    periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
    creators: DEMO_CREATOR_ROSTER,
    rosterScaleMultiplier: ROSTER_SCALE_META,
  });

  return <CreatorOpsApp initialClips={initialClips} initialAudit={initialAudit} />;
}
