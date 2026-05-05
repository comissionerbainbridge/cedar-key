import { CrewManagement } from "@/components/crew/crew-management";
import {
  inviteCrewMemberAction,
  updateCrewMemberStatusAction,
} from "@/lib/crew/actions";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { getCrewMembers } from "@/lib/services/crew-service";
import { createClient } from "@/lib/supabase/server";

export default async function CrewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const businessContext = await getActiveBusinessContext(supabase, user.id);
  const crew = businessContext
    ? await getCrewMembers(supabase, businessContext.business.id)
    : [];

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">Crew</p>
        <h1 className="mt-2 text-3xl font-semibold">First mate contributors.</h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Give trusted crew a free contribution lane so trip media, catch
          details, notes, and voice logs are easier to capture while the captain
          runs the boat.
        </p>
      </section>
      <CrewManagement
        action={inviteCrewMemberAction}
        crew={crew}
        updateStatusAction={updateCrewMemberStatusAction}
      />
    </div>
  );
}
