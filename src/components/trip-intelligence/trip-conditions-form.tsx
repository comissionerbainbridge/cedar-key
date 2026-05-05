"use client";

import { useActionState } from "react";
import type { TripConditions } from "@/lib/services/trip-condition-service";
import type { TripIntelligenceActionState } from "@/lib/trip-intelligence/actions";

type TripConditionsFormProps = {
  action: (
    previousState: TripIntelligenceActionState,
    formData: FormData,
  ) => Promise<TripIntelligenceActionState>;
  conditions: TripConditions | null;
  tripId: string;
};

const initialState: TripIntelligenceActionState = {};

const inputClass =
  "mt-2 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const textareaClass =
  "mt-2 min-h-20 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function Field({
  defaultValue,
  label,
  name,
  type = "text",
}: Readonly<{
  defaultValue?: number | string | null;
  label: string;
  name: string;
  type?: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        className={inputClass}
        defaultValue={defaultValue ?? ""}
        name={name}
        step={type === "number" ? "0.1" : undefined}
        type={type}
      />
    </label>
  );
}

function TextArea({
  defaultValue,
  label,
  name,
}: Readonly<{
  defaultValue?: string | null;
  label: string;
  name: string;
}>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea
        className={textareaClass}
        defaultValue={defaultValue ?? ""}
        name={name}
      />
    </label>
  );
}

export function TripConditionsForm({
  action,
  conditions,
  tripId,
}: TripConditionsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <section className="ledger-card rounded-lg p-4">
      <div>
        <p className="ledger-label text-sm font-semibold">
          Conditions
        </p>
        <h2 className="mt-2 text-xl font-semibold">
          Forecast data plus captain truth.
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          NOAA/station fields are stored separately from what the captain
          actually saw. That keeps future intelligence honest when the closest
          station does not match the fishing area.
        </p>
      </div>
      <form action={formAction} className="mt-4 space-y-5">
        <input name="trip_id" type="hidden" value={tripId} />
        <input
          name="noaa_station_selection_method"
          type="hidden"
          value="manual"
        />

        <div>
          <h3 className="text-base font-semibold text-slate-950">
            External/source fields
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              defaultValue={conditions?.noaa_station_id}
              label="NOAA station ID"
              name="noaa_station_id"
            />
            <Field
              defaultValue={conditions?.noaa_station_name}
              label="NOAA station name"
              name="noaa_station_name"
            />
            <Field
              defaultValue={conditions?.tide_stage}
              label="Tide stage"
              name="tide_stage"
            />
            <Field
              defaultValue={conditions?.tide_height_feet}
              label="Tide height, ft"
              name="tide_height_feet"
              type="number"
            />
            <Field
              defaultValue={conditions?.weather_summary}
              label="Weather summary"
              name="weather_summary"
            />
            <Field
              defaultValue={conditions?.wind_speed_mph}
              label="Wind speed, mph"
              name="wind_speed_mph"
              type="number"
            />
            <Field
              defaultValue={conditions?.wind_direction}
              label="Wind direction"
              name="wind_direction"
            />
            <Field
              defaultValue={conditions?.water_temperature_f}
              label="Water temp, F"
              name="water_temperature_f"
              type="number"
            />
            <Field
              defaultValue={conditions?.moon_phase}
              label="Moon phase"
              name="moon_phase"
            />
            <Field
              defaultValue={conditions?.moon_illumination_percent}
              label="Moon illumination %"
              name="moon_illumination_percent"
              type="number"
            />
            <Field
              defaultValue={conditions?.barometric_pressure}
              label="Barometric pressure"
              name="barometric_pressure"
              type="number"
            />
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-950">
            Captain observations
          </h3>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <TextArea
              defaultValue={conditions?.captain_water_clarity}
              label="Water clarity"
              name="captain_water_clarity"
            />
            <TextArea
              defaultValue={conditions?.captain_wind_chop}
              label="Wind/chop"
              name="captain_wind_chop"
            />
            <TextArea
              defaultValue={conditions?.captain_bait_activity}
              label="Bait activity"
              name="captain_bait_activity"
            />
            <TextArea
              defaultValue={conditions?.captain_fish_behavior}
              label="Fish behavior"
              name="captain_fish_behavior"
            />
            <TextArea
              defaultValue={conditions?.captain_current_notes}
              label="Current notes"
              name="captain_current_notes"
            />
            <TextArea
              defaultValue={conditions?.captain_pattern_notes}
              label="Notable pattern"
              name="captain_pattern_notes"
            />
            <TextArea
              defaultValue={conditions?.captain_condition_corrections}
              label="Correction to station/forecast"
              name="captain_condition_corrections"
            />
            <TextArea
              defaultValue={conditions?.ai_condition_summary}
              label="AI condition summary placeholder"
              name="ai_condition_summary"
            />
          </div>
        </div>

        {state.error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {state.message}
          </p>
        )}
        <button
          className="h-11 rounded-md px-4 text-sm font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={pending}
          type="submit"
        >
          {pending ? "Saving..." : "Save conditions"}
        </button>
      </form>
    </section>
  );
}
