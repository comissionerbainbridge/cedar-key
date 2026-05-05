"use client";

import { useActionState } from "react";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  Booking,
  BookingWindow,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const inputClass =
  "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function FormMessage({ state }: Readonly<{ state: BookingFormState }>) {
  if (state.error) {
    return (
      <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {state.error}
      </p>
    );
  }

  if (state.message) {
    return (
      <p className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
        {state.message}
      </p>
    );
  }

  return null;
}

export function BookingManagement({
  bookings,
  createBookingWindowAction,
  createTripOfferingAction,
  offerings,
  updateBookingStatusAction,
  windows,
}: Readonly<{
  bookings: Booking[];
  createBookingWindowAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  createTripOfferingAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  offerings: TripOffering[];
  updateBookingStatusAction: (formData: FormData) => Promise<void>;
  windows: BookingWindow[];
}>) {
  const [offeringState, offeringAction, offeringPending] = useActionState(
    createTripOfferingAction,
    initialState,
  );
  const [windowState, windowAction, windowPending] = useActionState(
    createBookingWindowAction,
    initialState,
  );

  return (
    <div className="space-y-6">
      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">Bookings</p>
            <h2 className="mt-2 text-xl font-semibold">Requests and trip sheet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Confirm requests, cancel them, or mark completed after the trip.
            </p>
          </div>
        </div>
        {bookings.length === 0 ? (
          <p className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
            No booking requests yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200">
            {bookings.map((booking) => (
              <div
                className="grid gap-3 py-4 lg:grid-cols-[1fr_auto]"
                key={booking.id}
              >
                <div>
                  <p className="font-semibold text-slate-950">
                    {booking.trip_offerings?.title ?? "Charter request"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatDateTime(booking.scheduled_start)} -{" "}
                    {booking.customer_name}, party of {booking.party_size}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {booking.customer_email}
                    {booking.customer_phone ? ` - ${booking.customer_phone}` : ""}
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                    {booking.status.replaceAll("_", " ")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  {(["confirmed", "cancelled", "completed", "no_show"] as const).map(
                    (status) => (
                      <form action={updateBookingStatusAction} key={status}>
                        <input name="booking_id" type="hidden" value={booking.id} />
                        <input name="status" type="hidden" value={status} />
                        <button className="h-9 rounded-md border border-slate-300 bg-white px-3 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-cyan-700 hover:text-cyan-800">
                          {status.replaceAll("_", " ")}
                        </button>
                      </form>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <form action={offeringAction} className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Trip offerings</p>
          <h2 className="mt-2 text-xl font-semibold">Create a bookable trip.</h2>
          <div className="mt-4 grid gap-3">
            <input className={inputClass} name="title" placeholder="Half-Day Inshore Charter" />
            <textarea
              className="min-h-24 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100"
              name="description"
              placeholder="Family-friendly inshore redfish and trout trip."
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <input className={inputClass} name="duration_minutes" placeholder="240" type="number" />
              <input className={inputClass} name="base_price" placeholder="650" type="number" />
              <input className={inputClass} name="max_guests" placeholder="4" type="number" />
            </div>
            <input className={inputClass} name="charter_type" placeholder="inshore" />
          </div>
          <FormMessage state={offeringState} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="btn-primary-ledger h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
              disabled={offeringPending}
            >
              {offeringPending ? "Saving..." : "Add offering"}
            </button>
            <button
              className="btn-secondary-ledger h-11 rounded-md px-4 text-sm font-semibold"
              type="reset"
            >
              Cancel
            </button>
          </div>
        </form>

        <form action={windowAction} className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Availability</p>
          <h2 className="mt-2 text-xl font-semibold">Add a weekly window.</h2>
          <div className="mt-4 grid gap-3">
            <select className={inputClass} name="trip_offering_id">
              <option value="">Choose offering</option>
              {offerings.map((offering) => (
                <option key={offering.id} value={offering.id}>
                  {offering.title}
                </option>
              ))}
            </select>
            <div className="grid gap-3 sm:grid-cols-2">
              <select className={inputClass} name="weekday">
                {weekdays.map((weekday, index) => (
                  <option key={weekday} value={index + 1}>
                    {weekday}
                  </option>
                ))}
              </select>
              <input className={inputClass} name="start_time" type="time" />
            </div>
          </div>
          <FormMessage state={windowState} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="btn-primary-ledger h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
              disabled={windowPending}
            >
              {windowPending ? "Saving..." : "Add window"}
            </button>
            <button
              className="btn-secondary-ledger h-11 rounded-md px-4 text-sm font-semibold"
              type="reset"
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      <section className="ledger-card rounded-lg p-4">
        <p className="ledger-label text-sm font-semibold">Active windows</p>
        {windows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            Add an offering and a weekly window to open the public request page.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {windows.map((window) => (
              <div
                className="rounded-md border border-slate-200 bg-white/55 p-3 text-sm"
                key={window.id}
              >
                <p className="font-semibold">
                  {window.trip_offerings?.title ?? "Trip offering"}
                </p>
                <p className="mt-1 text-slate-600">
                  {weekdays[window.weekday]} at {window.start_time.slice(0, 5)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
