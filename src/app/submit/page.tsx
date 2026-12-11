import CreatorSubmitForm from "@/components/CreatorSubmitForm";
import { fetchLiveSubmissions } from "@/lib/submissions-store";
import { getIntegrationEnvStatus } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function SubmitClipPage() {
  const envStatus = getIntegrationEnvStatus();
  const { clips } = await fetchLiveSubmissions();

  return <CreatorSubmitForm envStatus={envStatus} liveCount={clips.length} />;
}
