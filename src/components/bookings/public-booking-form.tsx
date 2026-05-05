"use client";

import { useActionState, useMemo, useState } from "react";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  BookingWindow,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function PublicBookingForm({
  action,
  businessSlug,
  offerings,
  windows,
}: Readonly<{
  action: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  businessSlug: string;
  offerings: TripOffering[];
  windows: BookingWindow[];
}>) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [offeringId, setOfferingId] = useState(offerings[0]?.id ?? "");
  const selectedOffering = offerings.find((offering) => offering.id === offeringId);
  const matchingWindows = useMemo(
    () => windows.filter((window) => window.trip_offering_id === offeringId),
    [offeringId, windows],
  );

  return (
    <form action={formAction} className="ledger-card rounded-lg p-4 sm:p-5">
      <input name="business_slug" type="hidden" value={businessSlug} />
      <input
        name="duration_minutes"
        type="hidden"
        value={selectedOffering?.duration_minutes ?? 240}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Trip</span>
          <select
            className={`${inputClass} mt-2`}
            name="trip_offering_id"
            onChange={(event) => setOfferingId(event.target.value)}
            value={offeringId}
          >
            {offerings.map((offering) => (
              <option key={offering.id} value={offering.id}>
                {offering.title}
                {offering.base_price ? ` - $${offering.base_price}` : ""}
              </option>
            ))}
          </select>
          {selectedOffering?.description && (
            <span className="mt-2 block text-sm leading-6 text-slate-600">
              {selectedOffering.description}
            </span>
          )}
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Date</span>
          <input className={`${inputClass} mt-2`} name="date" required type="date" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Start time</span>
          <select className={`${inputClass} mt-2`} name="start_time" required>
            <option value="">Choose time</option>
            {matchingWindows.map((window) => (
              <option key={window.id} value={window.start_time.slice(0, 5)}>
                {window.start_time.slice(0, 5)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Name</span>
          <input className={`${inputClass} mt-2`} name="customer_name" required />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input className={`${inputClass} mt-2`} name="customer_email" required type="email" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Phone</span>
          <input className={`${inputClass} mt-2`} name="customer_phone" type="tel" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Party size</span>
          <input
            className={`${inputClass} mt-2`}
            defaultValue="2"
            min="1"
            name="party_size"
            required
            type="number"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Notes</span>
          <textarea
            className="mt-2 min-h-28 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
            name="customer_notes"
            placeholder="Target species, kids on board, accessibility needs, or timing notes."
          />
        </label>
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
      <button
        className="btn-primary-ledger mt-5 h-12 w-full rounded-md px-5 text-base font-semibold disabled:bg-slate-400 sm:w-auto"
        disabled={pending || offerings.length === 0 || matchingWindows.length === 0}
      >
        {pending ? "Sending..." : "Request trip"}
      </button>
    </form>
  );
}
