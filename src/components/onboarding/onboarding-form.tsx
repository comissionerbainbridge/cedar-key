"use client";

import { useActionState, useState } from "react";
import { ContentDirectionFields } from "@/components/content/content-direction-fields";
import type { OnboardingState } from "@/lib/onboarding/actions";
import type { BusinessContext } from "@/lib/services/business-service";
import type { Profile } from "@/lib/services/profile-service";
import type { Region } from "@/lib/services/taxonomy-service";
import type { Vessel } from "@/lib/services/vessel-service";
import { CTA_OPTIONS, TONE_OPTIONS } from "@/lib/profile/options";
import { VESSEL_TYPE_OPTIONS } from "@/lib/vessels/options";

type OnboardingFormProps = {
  action: (
    previousState: OnboardingState,
    formData: FormData,
  ) => Promise<OnboardingState>;
  businessContext: BusinessContext | null;
  profile: Profile | null;
  regions: Region[];
  vessel: Vessel | null;
};

const initialState: OnboardingState = {};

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

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const textareaClass =
  "min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function OnboardingForm({
  action,
  businessContext,
  profile,
  regions,
  vessel,
}: OnboardingFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const initialTone = !profile?.preferred_tone
    ? ""
    : TONE_OPTIONS.includes(profile.preferred_tone)
      ? profile.preferred_tone
      : "other";
  const initialCta = !profile?.preferred_cta
    ? ""
    : CTA_OPTIONS.includes(profile.preferred_cta)
      ? profile.preferred_cta
      : "other";
  const [tone, setTone] = useState(initialTone);
  const [cta, setCta] = useState(initialCta);
  const stateRegions = regions.filter((region) => region.region_type === "state");
  const [selectedState, setSelectedState] = useState(
    stateRegions.find((region) => region.name === "Florida")?.id ||
      stateRegions[0]?.id ||
      "",
  );
  const childRegions = regions.filter(
    (region) => region.parent_region_id === selectedState,
  );
  const [selectedRegion, setSelectedRegion] = useState(childRegions[0]?.id || "");
  const localRegions = regions.filter(
    (region) => region.parent_region_id === selectedRegion,
  );
  const [selectedLocal, setSelectedLocal] = useState(localRegions[0]?.id || "");
  const selectedHomePort =
    regions.find((region) => region.id === selectedLocal) ||
    regions.find((region) => region.id === selectedRegion) ||
    regions.find((region) => region.id === selectedState);

  return (
    <form action={formAction} className="space-y-6" encType="multipart/form-data">
      <input name="vessel_id" type="hidden" value={vessel?.id ?? ""} />
      <input name="home_port" type="hidden" value={selectedHomePort?.name ?? ""} />
      <input name="primary_region_id" type="hidden" value={selectedHomePort?.id ?? ""} />

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Business profile
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Create your charter business profile.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Solo captains can keep this simple. CatchLedger will set up the
            business record, captain profile, and first vessel behind the
            scenes.
          </p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Captain name">
            <input
              className={inputClass}
              defaultValue={profile?.captain_name ?? ""}
              name="captain_name"
              placeholder="Captain Ben"
              required
              type="text"
            />
          </Field>
          <Field label="Business name">
            <input
              className={inputClass}
              defaultValue={profile?.business_name ?? ""}
              name="business_name"
              placeholder="CatchLedger Charters"
              required
              type="text"
            />
          </Field>
          <Field label="Phone">
            <input
              className={inputClass}
              defaultValue={profile?.phone ?? ""}
              name="phone"
              placeholder="(555) 123-4567"
              required
              type="tel"
            />
          </Field>
          <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
            <Field label="State">
              <select
                className={inputClass}
                onChange={(event) => {
                  const nextState = event.target.value;
                  const nextRegions = regions.filter(
                    (region) => region.parent_region_id === nextState,
                  );
                  setSelectedState(nextState);
                  setSelectedRegion(nextRegions[0]?.id || "");
                  setSelectedLocal("");
                }}
                required
                value={selectedState}
              >
                {stateRegions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Region or coast">
              <select
                className={inputClass}
                onChange={(event) => {
                  const nextRegion = event.target.value;
                  const nextLocals = regions.filter(
                    (region) => region.parent_region_id === nextRegion,
                  );
                  setSelectedRegion(nextRegion);
                  setSelectedLocal(nextLocals[0]?.id || "");
                }}
                required
                value={selectedRegion}
              >
                {childRegions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="City or port">
              <select
                className={inputClass}
                onChange={(event) => setSelectedLocal(event.target.value)}
                value={selectedLocal}
              >
                <option value="">Use region</option>
                {localRegions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Website">
            <input
              className={inputClass}
              defaultValue={profile?.website_url ?? ""}
              name="website_url"
              placeholder="yourcharter.com"
              type="text"
            />
          </Field>
          <Field label="Booking link">
            <input
              className={inputClass}
              defaultValue={profile?.booking_url ?? ""}
              name="booking_url"
              placeholder="yourcharter.com/book"
              type="text"
            />
          </Field>
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <ContentDirectionFields contentProfile={null} />
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Voice
          </p>
          <h2 className="mt-2 text-xl font-semibold">How should drafts sound?</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Preferred tone">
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
            <select
              className={inputClass}
              name="preferred_cta_select"
              onChange={(event) => setCta(event.target.value)}
              value={cta}
            >
              <option value="">No preference</option>
              {CTA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
              <option value="other">Other, please specify</option>
            </select>
            {cta === "other" && (
              <input
                className={`${inputClass} mt-3`}
                defaultValue={
                  profile?.preferred_cta &&
                  !CTA_OPTIONS.includes(profile.preferred_cta)
                    ? profile.preferred_cta
                    : ""
                }
                name="preferred_cta_other"
                placeholder="Write your preferred CTA"
                type="text"
              />
            )}
          </Field>
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Primary vessel
          </p>
          <h2 className="mt-2 text-xl font-semibold">Add the boat you run most.</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-dashed border-slate-300 bg-white/35 p-4 sm:col-span-2">
            <Field label="Boat photo">
              <input
                accept="image/*"
                className="block w-full text-sm text-slate-700 file:mr-3 file:h-10 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:text-sm file:font-semibold file:text-white"
                name="vessel_photo"
                type="file"
              />
            </Field>
          </div>
          <Field label="Vessel name">
            <input
              className={inputClass}
              defaultValue={vessel?.name ?? ""}
              name="vessel_name"
              placeholder="Sea Proof"
              required
              type="text"
            />
          </Field>
          <Field label="Vessel type">
            <select
              className={inputClass}
              defaultValue={vessel?.vessel_type ?? ""}
              name="vessel_type"
            >
              <option value="">Select type</option>
              {VESSEL_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Max passengers">
            <input
              className={inputClass}
              defaultValue={vessel?.max_passengers ?? ""}
              max={30}
              min={1}
              name="max_passengers"
              placeholder="6"
              type="number"
            />
          </Field>
          <Field label="Draft, in Inches">
            <input
              className={inputClass}
              defaultValue={vessel?.draft ?? ""}
              max={36}
              min={1}
              name="draft"
              placeholder="10"
              type="number"
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Primary purpose">
              <textarea
                className={textareaClass}
                defaultValue={vessel?.purpose ?? ""}
                name="purpose"
                placeholder="Inshore redfish and trout trips, family-friendly half days"
              />
            </Field>
          </div>
        </div>
      </section>

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <button
          className="h-12 w-full rounded-md bg-slate-950 px-4 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto sm:min-w-48"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving..." : "Finish onboarding"}
        </button>
        {businessContext && (
          <p className="mt-3 text-sm text-slate-600">
            Updating {businessContext.business.name}.
          </p>
        )}
      </div>
    </form>
  );
}
