import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { completeOnboarding } from "@/lib/onboarding/actions";
import { getProfile } from "@/lib/services/profile-service";
import { isOnboardingComplete } from "@/lib/services/onboarding-service";
import { getFirstActiveVessel } from "@/lib/services/vessel-service";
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

  const [profile, vessel] = await Promise.all([
    getProfile(supabase, user.id),
    getFirstActiveVessel(supabase, user.id),
  ]);

  return (
    <main className="app-background px-4 py-6 text-slate-950">
      <div className="app-content mx-auto w-full max-w-3xl">
        <section className="page-hero mb-6">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger setup
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Set up your captain workspace.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            This gives CatchLedger enough context to write useful trip proof and
            attach new trips to your first vessel.
          </p>
        </section>
        <OnboardingForm
          action={completeOnboarding}
          profile={profile}
          vessel={vessel}
        />
      </div>
    </main>
  );
}
