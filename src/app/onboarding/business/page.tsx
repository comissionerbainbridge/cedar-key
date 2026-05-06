import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { completeOnboarding } from "@/lib/onboarding/actions";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { isOnboardingComplete } from "@/lib/services/onboarding-service";
import { getProfile } from "@/lib/services/profile-service";
import { getActiveRegions } from "@/lib/services/taxonomy-service";
import { getFirstActiveVessel } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";

export default async function BusinessOnboardingPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/sign-in");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const anglerComplete = await isOnboardingComplete(supabase, user.id);

  if (!anglerComplete) {
    redirect("/onboarding");
  }

  const [profile, vessel, regions, businessContext] = await Promise.all([
    getProfile(supabase, user.id),
    getFirstActiveVessel(supabase, user.id),
    getActiveRegions(supabase),
    getActiveBusinessContext(supabase, user.id),
  ]);

  return (
    <main className="app-background px-4 py-6 text-slate-950">
      <div className="app-content mx-auto w-full max-w-3xl">
        <section className="ledger-card mb-6 rounded-lg p-5">
          <p className="ledger-label text-sm font-semibold">
            Charter business setup
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Set up your captain workspace.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Create the business, captain, vessel, and content direction records
            that power booking requests and trip proof.
          </p>
        </section>
        <OnboardingForm
          action={completeOnboarding}
          businessContext={businessContext}
          profile={profile}
          regions={regions}
          vessel={vessel}
        />
      </div>
    </main>
  );
}
