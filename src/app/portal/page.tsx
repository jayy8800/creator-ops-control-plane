import CreatorPortalView from "@/components/CreatorPortalView";
import { DEMO_CREATOR_ROSTER, ROSTER_SCALE_META } from "@/lib/demo-data";
import { runWeeklyPayoutAudit } from "@/lib/payout-engine";

export default function PortalPage() {
  const initialAudit = runWeeklyPayoutAudit({
    periodLabel: "Week 49 · Dec 2 - Dec 8, 2026",
    creators: DEMO_CREATOR_ROSTER,
    rosterScaleMultiplier: ROSTER_SCALE_META,
  });

  return <CreatorPortalView initialAudit={initialAudit} />;
}
