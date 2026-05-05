"use client";

import { useMemo } from "react";
import { useActionState } from "react";
import type { Customer } from "@/lib/services/customer-service";
import type { Vessel } from "@/lib/services/vessel-service";
import type { TripFormState } from "@/lib/trips/actions";

type StartTripFormProps = {
  action: (
    previousState: TripFormState,
    formData: FormData,
  ) => Promise<TripFormState>;
  customers: Customer[];
  vessels: Vessel[];
};

const initialState: TripFormState = {};

const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function StartTripForm({
  action,
  customers,
  vessels,
}: StartTripFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const now = useMemo(() => new Date(), []);
  const startedDate = now.toISOString().slice(0, 10);
  const startedTime = now.toTimeString().slice(0, 5);

  return (
    <form action={formAction} className="ledger-card rounded-lg p-5">
      <input name="started_date" type="hidden" value={startedDate} />
      <input name="started_time" type="hidden" value={startedTime} />

      <div>
        <p className="ledger-label text-sm font-semibold">Start trip</p>
        <h2 className="mt-2 text-2xl font-semibold">Pick the boat and go.</h2>
        <p className="mt-2 text-base leading-7 text-slate-600">
          Customer details help later, but the only required choice is the
          vessel. CatchLedger will open the live capture screen next.
        </p>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Vessel</span>
          <select
            className={`${inputClass} mt-2`}
            defaultValue={vessels[0]?.id ?? ""}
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
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            Customer, if known
          </span>
          <select className={`${inputClass} mt-2`} name="customer_id">
            <option value="">No customer selected</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.display_name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            New customer name
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="new_customer_name"
            placeholder="Guest name"
            type="text"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            New customer phone
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="new_customer_phone"
            placeholder="Phone number"
            type="tel"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">
            New customer email
          </span>
          <input
            className={`${inputClass} mt-2`}
            name="new_customer_email"
            placeholder="guest@example.com"
            type="email"
          />
        </label>
      </div>

      {state.error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        className="mt-5 h-14 w-full rounded-md px-5 text-lg font-semibold btn-primary-ledger disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto"
        disabled={pending}
        type="submit"
      >
        {pending ? "Starting..." : "Start trip capture"}
      </button>
    </form>
  );
}
