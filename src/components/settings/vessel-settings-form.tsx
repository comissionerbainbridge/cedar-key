"use client";

import { useActionState } from "react";
import type { SettingsFormState } from "@/lib/settings/actions";
import type { VesselWithPhotoUrl } from "@/lib/services/vessel-service";
import {
  DRAFT_INCH_OPTIONS,
  MAX_PASSENGER_OPTIONS,
  VESSEL_TYPE_OPTIONS,
} from "@/lib/vessels/options";

type VesselSettingsFormProps = {
  action: (
    previousState: SettingsFormState,
    formData: FormData,
  ) => Promise<SettingsFormState>;
  vessel?: VesselWithPhotoUrl;
};

const initialState: SettingsFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function VesselSettingsForm({ action, vessel }: VesselSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="ledger-card rounded-lg p-4"
    >
      <input name="vessel_id" type="hidden" value={vessel?.id ?? ""} />
      {vessel?.features.map((feature) => (
        <input
          key={feature}
          name="existing_feature"
          type="hidden"
          value={feature}
        />
      ))}
      <div>
        <p className="ledger-label text-sm font-semibold">
          {vessel ? "Vessel" : "Add vessel"}
        </p>
        <h3 className="mt-2 text-lg font-semibold">
          {vessel ? vessel.name : "Add another boat."}
        </h3>
      </div>
      {vessel?.photoSignedUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={vessel.photo_original_filename ?? vessel.name}
          className="mt-4 aspect-video w-full rounded-md bg-slate-100 object-cover"
          decoding="async"
          loading="lazy"
          src={vessel.photoSignedUrl}
        />
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input
            className={`${inputClass} mt-2`}
            defaultValue={vessel?.name ?? ""}
            name="vessel_name"
            required
            type="text"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Type</span>
          <select
            className={`${inputClass} mt-2`}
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
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Max passengers
          </span>
          <select
            className={`${inputClass} mt-2`}
            defaultValue={vessel?.max_passengers ?? ""}
            name="max_passengers"
          >
            <option value="">Select capacity</option>
            {MAX_PASSENGER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Draft, inches
          </span>
          <select
            className={`${inputClass} mt-2`}
            defaultValue={vessel?.draft ?? ""}
            name="draft"
          >
            <option value="">Select draft</option>
            {DRAFT_INCH_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option} in
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Vessel photo
          </span>
          <input
            accept="image/*"
            className="mt-2 block w-full text-sm text-slate-700 file:mr-4 file:h-11 file:rounded-md file:border-0 file:bg-slate-950 file:px-4 file:text-sm file:font-semibold file:text-white"
            name="vessel_photo"
            type="file"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">
            Add feature
          </span>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              className={inputClass}
              name="new_feature"
              placeholder="T-top, livewell, tower, full shade"
              type="text"
            />
            <button
              className="h-12 rounded-md px-4 text-sm font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
              disabled={pending}
              type="submit"
            >
              {pending ? "Adding..." : "Add feature"}
            </button>
          </div>
        </label>
        {vessel && vessel.features.length > 0 && (
          <div className="sm:col-span-2">
            <p className="text-sm font-medium text-slate-700">Features</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {vessel.features.map((feature) => (
                <label
                  className="flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
                  key={feature}
                >
                  <span>{feature}</span>
                  <input
                    className="h-4 w-4 accent-red-700"
                    name="remove_feature"
                    type="checkbox"
                    value={feature}
                  />
                  <span className="text-xs text-red-700">Remove</span>
                </label>
              ))}
            </div>
          </div>
        )}
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Purpose</span>
          <textarea
            className="mt-2 min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            defaultValue={vessel?.purpose ?? ""}
            name="purpose"
          />
        </label>
      </div>
      {state.error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {state.message}
        </p>
      )}
      <button
        className="mt-4 h-12 w-full rounded-md px-5 text-base font-semibold btn-secondary-ledger disabled:cursor-not-allowed disabled:bg-slate-100 sm:w-auto"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving..." : vessel ? "Save vessel" : "Add vessel"}
      </button>
    </form>
  );
}
