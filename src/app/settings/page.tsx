import { BusinessSettingsForm } from "@/components/settings/business-settings-form";
import { VesselSettingsForm } from "@/components/settings/vessel-settings-form";
import Link from "next/link";
import {
  saveVesselAction,
  updateBusinessProfileAction,
} from "@/lib/settings/actions";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { getBusinessContentProfile } from "@/lib/services/content-profile-service";
import {
  getProfile,
  getProfilePhotoSignedUrl,
} from "@/lib/services/profile-service";
import { getActiveVesselsWithPhotoUrls } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [profile, businessContext, vessels] = await Promise.all([
    getProfile(supabase, user.id),
    getActiveBusinessContext(supabase, user.id),
    getActiveVesselsWithPhotoUrls(supabase, user.id),
  ]);
  const contentProfile = businessContext
    ? await getBusinessContentProfile(supabase, businessContext.business.id)
    : null;
  const profilePhotoSignedUrl = await getProfilePhotoSignedUrl(
    supabase,
    profile,
  );

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Settings
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Business setup.</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          Keep the profile, voice, and vessel details that power trip content
          and customer follow-up.
        </p>
      </section>

      <BusinessSettingsForm
        action={updateBusinessProfileAction}
        contentProfile={contentProfile}
        profile={profile}
        profilePhotoSignedUrl={profilePhotoSignedUrl}
      />

      <section className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          {vessels.map((vessel) => (
            <VesselSettingsForm
              action={saveVesselAction}
              key={vessel.id}
              vessel={vessel}
            />
          ))}
          <VesselSettingsForm action={saveVesselAction} />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">
            Account
          </p>
          <h2 className="mt-2 text-xl font-semibold">Signed in as</h2>
          <p className="mt-2 break-all text-sm text-slate-600">
            {user.email ?? user.id}
          </p>
          <Link
            className="mt-4 inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
            href={`/captains/${user.id}`}
          >
            View public profile
          </Link>
        </div>
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">
            AI mode
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            {process.env.AI_PROVIDER || "mock"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Content generation is provider-backed through the server boundary.
            No service-role keys are used in client code.
          </p>
        </div>
      </section>
    </div>
  );
}
