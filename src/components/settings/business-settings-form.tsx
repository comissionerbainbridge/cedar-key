"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { ContentDirectionFields } from "@/components/content/content-direction-fields";
import type { SettingsFormState } from "@/lib/settings/actions";
import type { BusinessContentProfile } from "@/lib/services/content-profile-service";
import type { Profile } from "@/lib/services/profile-service";
import { TONE_OPTIONS } from "@/lib/profile/options";

type BusinessSettingsFormProps = {
  action: (
    previousState: SettingsFormState,
    formData: FormData,
  ) => Promise<SettingsFormState>;
  contentProfile: BusinessContentProfile | null;
  profile: Profile | null;
  profilePhotoSignedUrl: string | null;
};

const initialState: SettingsFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function Field({
  children,
  label,
}: Readonly<{
  children: React.ReactNode;
  label: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

export function BusinessSettingsForm({
  action,
  contentProfile,
  profile,
  profilePhotoSignedUrl,
}: BusinessSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const initialToneSelect = useMemo(() => {
    if (!profile?.preferred_tone) {
      return "";
    }

    return TONE_OPTIONS.includes(profile.preferred_tone)
      ? profile.preferred_tone
      : "other";
  }, [profile?.preferred_tone]);
  const [tone, setTone] = useState(initialToneSelect);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4 sm:p-5"
      encType="multipart/form-data"
    >
      <input
        name="onboarding_completed_at"
        type="hidden"
        value={profile?.onboarding_completed_at ?? ""}
      />
      <div>
        <p className="ledger-label text-sm font-semibold">
          Business profile
        </p>
        <h2 className="mt-2 text-xl font-semibold">How CatchLedger represents you.</h2>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-dashed border-slate-300 bg-white/35 p-4 sm:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {profilePhotoSignedUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={profile?.captain_name || "Profile photo"}
                className="h-24 w-24 rounded-lg border border-slate-200 bg-slate-100 object-cover"
                decoding="async"
                loading="lazy"
                src={profilePhotoSignedUrl}
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                Photo
              </div>
            )}
            <label className="block flex-1">
              <span className="text-sm font-semibold text-slate-700">
                Profile photo
              </span>
              <input
                accept="image/*"
                className="mt-2 block w-full text-sm text-slate-700 file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:text-sm file:font-semibold file:text-white"
                name="profile_photo"
                type="file"
              />
              <span className="mt-2 block text-sm leading-6 text-slate-600">
                Used on your public captain profile and social-facing posts.
              </span>
            </label>
          </div>
        </div>
        <Field label="Name">
          <input
            className={inputClass}
            defaultValue={profile?.captain_name ?? ""}
            name="captain_name"
            type="text"
          />
        </Field>
        <Field label="Business name">
          <input
            className={inputClass}
            defaultValue={profile?.business_name ?? ""}
            name="business_name"
            type="text"
          />
        </Field>
        <Field label="Home port">
          <input
            className={inputClass}
            defaultValue={profile?.home_port ?? ""}
            name="home_port"
            type="text"
          />
        </Field>
        <Field label="Phone">
          <input
            className={inputClass}
            defaultValue={profile?.phone ?? ""}
            name="phone"
            type="tel"
          />
        </Field>
        <Field label="Website">
          <input
            className={inputClass}
            defaultValue={profile?.website_url ?? ""}
            name="website_url"
            type="text"
          />
        </Field>
        <Field label="Booking link">
          <input
            className={inputClass}
            defaultValue={profile?.booking_url ?? ""}
            name="booking_url"
            type="text"
          />
        </Field>
        <Field label="Preferred tone">
          <input
            name="preferred_tone"
            type="hidden"
            value={profile?.preferred_tone ?? ""}
          />
          <select
            className={inputClass}
            name="preferred_tone_select"
            onChange={(event) => setTone(event.target.value)}
            value={tone}
          >
            <option value="">No preference</option>
            {TONE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
            <option value="other">Other, please specify</option>
          </select>
          {tone === "other" && (
            <input
              className={`${inputClass} mt-3`}
              defaultValue={
                profile?.preferred_tone &&
                !TONE_OPTIONS.includes(profile.preferred_tone)
                  ? profile.preferred_tone
                  : ""
              }
              name="preferred_tone_other"
              placeholder="Describe your tone"
              type="text"
            />
          )}
        </Field>
        <Field label="Preferred call to action">
          <input
            className={inputClass}
            defaultValue={profile?.preferred_cta ?? ""}
            name="preferred_cta"
            placeholder="Message us to get on the calendar"
            type="text"
          />
        </Field>
        <Field label="Profile highlight">
          <input
            className={inputClass}
            defaultValue={profile?.profile_highlight ?? ""}
            name="profile_highlight"
            placeholder="Redfish specialist, family trips, shallow-water sight fishing"
            type="text"
          />
        </Field>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Credential notes
          </span>
          <textarea
            className="mt-2 min-h-28 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            defaultValue={profile?.credentials ?? ""}
            name="credentials"
            placeholder="Captain's license, degrees, certifications, safety credentials, guide affiliations"
          />
        </label>
        <div className="rounded-md border border-dashed border-slate-300 bg-white/35 p-4 sm:col-span-2">
          <p className="text-sm font-semibold text-slate-700">
            Credential images
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            License, degree, certification, and document image uploads are
            planned for the public profile trust section. For now, add the
            written credential summary above.
          </p>
        </div>
      </div>
      <div className="mt-6 border-t border-slate-200 pt-6">
        <ContentDirectionFields contentProfile={contentProfile} />
      </div>
      {state.error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          className="h-12 w-full rounded-md px-5 text-base font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving..." : "Save business settings"}
        </button>
        <Link
          className="flex h-12 w-full items-center justify-center rounded-md px-5 text-base font-semibold btn-secondary-ledger sm:w-auto"
          href="/dashboard"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
