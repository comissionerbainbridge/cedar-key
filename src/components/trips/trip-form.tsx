"use client";

import { useActionState } from "react";
import type { Customer } from "@/lib/services/customer-service";
import type { Trip } from "@/lib/services/trip-service";
import type { Vessel } from "@/lib/services/vessel-service";
import type { TripFormState } from "@/lib/trips/actions";

type TripFormProps = {
  action: (
    previousState: TripFormState,
    formData: FormData,
  ) => Promise<TripFormState>;
  customers: Customer[];
  mode: "create" | "edit";
  trip?: Trip;
  vessels: Vessel[];
};

const initialState: TripFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

const textareaClass =
  "min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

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

export function TripForm({
  action,
  customers,
  mode,
  trip,
  vessels,
}: TripFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {trip?.id && <input name="trip_id" type="hidden" value={trip.id} />}

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Trip basics
          </p>
          <h2 className="mt-2 text-xl font-semibold">What happened today?</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Trip date">
            <input
              className={inputClass}
              defaultValue={trip?.trip_date ?? new Date().toISOString().slice(0, 10)}
              name="trip_date"
              required
              type="date"
            />
          </Field>
          <Field label="Vessel">
            <select
              className={inputClass}
              defaultValue={trip?.vessel_id ?? vessels[0]?.id ?? ""}
              name="vessel_id"
              required
            >
              <option value="">Select vessel</option>
              {vessels.map((vessel) => (
                <option key={vessel.id} value={vessel.id}>
                  {vessel.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Launch location">
            <input
              className={inputClass}
              defaultValue={trip?.launch_location ?? ""}
              name="launch_location"
              placeholder="Marina, ramp, inlet"
              required
              type="text"
            />
          </Field>
          <Field label="Trip type">
            <input
              className={inputClass}
              defaultValue={trip?.trip_type ?? ""}
              name="trip_type"
              placeholder="Inshore half day"
              required
              type="text"
            />
          </Field>
          <Field label="Departure time">
            <input
              className={inputClass}
              defaultValue={trip?.departure_time?.slice(0, 5) ?? ""}
              name="departure_time"
              type="time"
            />
          </Field>
          <Field label="Return time">
            <input
              className={inputClass}
              defaultValue={trip?.return_time?.slice(0, 5) ?? ""}
              name="return_time"
              type="time"
            />
          </Field>
          <Field label="Party size">
            <input
              className={inputClass}
              defaultValue={trip?.party_size ?? ""}
              min={1}
              name="party_size"
              placeholder="4"
              type="number"
            />
          </Field>
          <Field label="Customer">
            <select
              className={inputClass}
              defaultValue={trip?.customer_id ?? ""}
              name="customer_id"
            >
              <option value="">No customer selected</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.display_name}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Quick customer
          </p>
          <h2 className="mt-2 text-xl font-semibold">Add someone new if needed.</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="New customer name">
            <input
              className={inputClass}
              name="new_customer_name"
              placeholder="Guest name"
              type="text"
            />
          </Field>
          <Field label="New customer email">
            <input
              className={inputClass}
              name="new_customer_email"
              placeholder="guest@example.com"
              type="email"
            />
          </Field>
          <Field label="New customer phone">
            <input
              className={inputClass}
              name="new_customer_phone"
              placeholder="(555) 123-4567"
              type="tel"
            />
          </Field>
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Catch notes
          </p>
          <h2 className="mt-2 text-xl font-semibold">Capture the useful proof.</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Target species">
            <input
              className={inputClass}
              defaultValue={trip?.target_species ?? ""}
              name="target_species"
              placeholder="Redfish, trout"
              type="text"
            />
          </Field>
          <Field label="Actual species">
            <input
              className={inputClass}
              defaultValue={trip?.actual_species ?? ""}
              name="actual_species"
              placeholder="Redfish, black drum"
              type="text"
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Success summary">
              <textarea
                className={textareaClass}
                defaultValue={trip?.success_summary ?? ""}
                name="success_summary"
                placeholder="Strong morning bite, three slot reds, one personal best"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notable moments">
              <textarea
                className={textareaClass}
                defaultValue={trip?.notable_moments ?? ""}
                name="notable_moments"
                placeholder="First redfish for a young angler, double hookup, sight-cast fish"
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4 sm:p-5">
        <div>
          <p className="ledger-label text-sm font-semibold">
            Conditions
          </p>
          <h2 className="mt-2 text-xl font-semibold">Add context while it is fresh.</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Weather notes">
            <textarea
              className={textareaClass}
              defaultValue={trip?.weather_notes ?? ""}
              name="weather_notes"
            />
          </Field>
          <Field label="Water notes">
            <textarea
              className={textareaClass}
              defaultValue={trip?.water_notes ?? ""}
              name="water_notes"
            />
          </Field>
          <Field label="Tide notes">
            <textarea
              className={textareaClass}
              defaultValue={trip?.tide_notes ?? ""}
              name="tide_notes"
            />
          </Field>
          <Field label="Internal notes">
            <textarea
              className={textareaClass}
              defaultValue={trip?.internal_notes ?? ""}
              name="internal_notes"
            />
          </Field>
        </div>
      </section>

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <button
          className="h-12 w-full rounded-md bg-slate-950 px-4 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto sm:min-w-44"
          disabled={pending}
          type="submit"
        >
          {pending
            ? "Saving..."
            : mode === "create"
              ? "Save trip"
              : "Update trip"}
        </button>
      </div>
    </form>
  );
}
