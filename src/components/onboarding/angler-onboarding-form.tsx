"use client";

import { useActionState } from "react";
import type { OnboardingState } from "@/lib/onboarding/actions";
import type { Profile } from "@/lib/services/profile-service";
import type { Region, Species } from "@/lib/services/taxonomy-service";

type AnglerOnboardingFormProps = {
  action: (
    previousState: OnboardingState,
    formData: FormData,
  ) => Promise<OnboardingState>;
  profile: Profile | null;
  regions: Region[];
  species: Species[];
  userEmail: string | null;
  userMetadataUsername: string;
};

const initialState: OnboardingState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const textareaClass =
  "min-h-28 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function Field({
  children,
  helper,
  label,
}: Readonly<{
  children: React.ReactNode;
  helper?: string;
  label: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {helper && <span className="mt-1 block text-sm text-slate-500">{helper}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export function AnglerOnboardingForm({
  action,
  profile,
  regions,
  species,
  userEmail,
  userMetadataUsername,
}: AnglerOnboardingFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const defaultDisplayName =
    profile?.angler_display_name ||
    profile?.captain_name ||
    profile?.business_name ||
    userEmail?.split("@")[0] ||
    "";

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4 sm:p-5"
      encType="multipart/form-data"
    >
      <div>
        <p className="ledger-label text-sm font-semibold">Angler profile</p>
        <h2 className="mt-2 text-2xl font-semibold">
          Set up your CatchLedger profile.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          This is your basic account for following regions, saving trip
          memories, and booking charters. You can create a charter business
          later from the dashboard.
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field
          helper="Your public handle. Use letters, numbers, underscores, or hyphens."
          label="Username"
        >
          <input
            autoComplete="username"
            className={inputClass}
            defaultValue={profile?.username ?? userMetadataUsername}
            maxLength={30}
            minLength={3}
            name="username"
            pattern="[a-zA-Z0-9_-]+"
            required
            type="text"
          />
        </Field>
        <Field label="Display name">
          <input
            className={inputClass}
            defaultValue={defaultDisplayName}
            name="angler_display_name"
            placeholder="Ben Bainbridge"
            required
            type="text"
          />
        </Field>
        <Field
          helper="Optional, but it helps CatchLedger show you relevant waters."
          label="Home waters"
        >
          <select
            className={inputClass}
            defaultValue={profile?.angler_default_region_id ?? ""}
            name="angler_default_region_id"
          >
            <option value="">Choose later</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Profile photo">
          <input
            accept="image/*"
            className="block w-full text-sm text-slate-700 file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:text-sm file:font-semibold file:text-white"
            name="profile_photo"
            type="file"
          />
        </Field>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Bio</span>
          <textarea
            className={`${textareaClass} mt-2`}
            defaultValue={profile?.angler_bio ?? ""}
            name="angler_bio"
            placeholder="Tell captains what kind of trips, waters, or fishing memories you care about."
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Favorite fish tale
          </span>
          <textarea
            className={`${textareaClass} mt-2`}
            defaultValue={profile?.favorite_fish_tale ?? ""}
            name="favorite_fish_tale"
            placeholder="A first fish, a near miss, a family trip, or the one that got away."
          />
        </label>
      </div>

      {species.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-medium text-slate-700">
            Favorite species, optional
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {species.slice(0, 12).map((item) => (
              <label
                className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-white/55 px-3 py-2 text-sm font-medium text-slate-700"
                key={item.id}
              >
                <input
                  className="h-4 w-4 rounded border-slate-300 text-cyan-800"
                  defaultChecked={profile?.angler_favorite_species_ids?.includes(
                    item.id,
                  )}
                  name="angler_favorite_species_id"
                  type="checkbox"
                  value={item.id}
                />
                <span>{item.common_name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {state.error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        className="btn-primary-ledger mt-5 h-12 w-full rounded-md px-5 text-base font-semibold disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : "Finish Angler setup"}
      </button>
    </form>
  );
}
