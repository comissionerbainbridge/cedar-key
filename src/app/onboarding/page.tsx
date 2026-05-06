import { redirect } from "next/navigation";
import { AnglerOnboardingForm } from "@/components/onboarding/angler-onboarding-form";
import { completeAnglerOnboarding } from "@/lib/onboarding/actions";
import { isOnboardingComplete } from "@/lib/services/onboarding-service";
import { getProfile } from "@/lib/services/profile-service";
import {
  getActiveRegions,
  getActiveSpecies,
} from "@/lib/services/taxonomy-service";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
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

  const complete = await isOnboardingComplete(supabase, user.id);

  if (complete) {
    redirect("/dashboard");
  }

  const [profile, regions, species] = await Promise.all([
    getProfile(supabase, user.id),
    getActiveRegions(supabase),
    getActiveSpecies(supabase),
  ]);
  const metadataUsername =
    typeof user.user_metadata?.username === "string"
      ? user.user_metadata.username
      : "";

  return (
    <main className="app-background px-4 py-6 text-slate-950">
      <div className="app-content mx-auto w-full max-w-3xl">
        <section className="ledger-card mb-6 rounded-lg p-5">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger setup
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Set up your Angler profile.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Every CatchLedger account starts with a simple Angler profile. You
            can follow regions, save trip memories, and upgrade to a charter
            business workspace when you are ready.
          </p>
        </section>
        <AnglerOnboardingForm
          action={completeAnglerOnboarding}
          profile={profile}
          regions={regions}
          species={species}
          userEmail={user.email ?? null}
          userMetadataUsername={metadataUsername}
        />
      </div>
    </main>
  );
}
