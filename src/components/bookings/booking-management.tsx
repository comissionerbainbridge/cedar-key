"use client";

import { useActionState, useMemo, useState } from "react";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  Booking,
  BookingBlockoff,
  BookingCalendarDay,
  BookingWindow,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const inputClass =
  "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${value}T00:00:00`));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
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

function CalendarDay({ day }: Readonly<{ day: BookingCalendarDay }>) {
  return (
    <article className="min-h-56 rounded-md border border-slate-200 bg-white/65 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-lg font-semibold text-slate-950">
            {formatDate(day.date)}
          </p>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            {day.tideContext.noaaStationName || "Station pending"}
          </p>
        </div>
        <span className="rounded-full bg-[#efe2c6] px-2 py-1 text-[10px] font-bold text-[#6f6048]">
          MI {day.tideContext.moonIlluminationPercent}%
        </span>
      </div>

      <div className="mt-3 grid gap-2 text-xs text-slate-600">
        <p>
          Sunrise {formatTime(day.tideContext.sunrise)} · Sunset{" "}
          {formatTime(day.tideContext.sunset)}
        </p>
        <p>{day.tideContext.moonPhase}</p>
        <p>
          High{" "}
          {day.tideContext.highTides
            .map((tide) => `${formatTime(tide.time)} ${tide.heightFeet}'`)
            .join(", ")}
        </p>
        <p>
          Low{" "}
          {day.tideContext.lowTides
            .map((tide) => `${formatTime(tide.time)} ${tide.heightFeet}'`)
            .join(", ")}
        </p>
      </div>

      <div className="mt-3 space-y-2">
        {day.slots.slice(0, 3).map((slot) => (
          <div
            className={`rounded-md border px-2 py-1 text-xs font-semibold ${
              slot.available
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-100 text-slate-500"
            }`}
            key={`${slot.start}-${slot.tripOfferingId}`}
          >
            {formatTime(slot.start)} · {slot.tripOfferingTitle}
            {!slot.available && slot.reason ? ` · ${slot.reason}` : ""}
          </div>
        ))}
        {day.bookings.map((booking) => (
          <div
            className="rounded-md border border-[#d97941]/30 bg-[#d97941]/10 px-2 py-1 text-xs font-semibold text-[#9f4e24]"
            key={booking.id}
          >
            {formatTime(booking.scheduled_start)} · {booking.customer_name} ·{" "}
            {booking.status.replaceAll("_", " ")}
          </div>
        ))}
        {day.blockoffs.map((blockoff) => (
          <div
            className="rounded-md border border-slate-300 bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600"
            key={blockoff.id}
          >
            Blocked · {blockoff.reason || "Unavailable"}
          </div>
        ))}
      </div>
    </article>
  );
}

function BookingRow({
  booking,
  startBookingTripAction,
  updateBookingStatusAction,
}: Readonly<{
  booking: Booking;
  startBookingTripAction: (formData: FormData) => Promise<void>;
  updateBookingStatusAction: (formData: FormData) => Promise<void>;
}>) {
  const canStart = booking.status === "confirmed";

  return (
    <div className="grid gap-3 border-t border-slate-200 py-4 lg:grid-cols-[1fr_auto]">
      <div>
        <p className="font-semibold text-slate-950">
          {booking.trip_offerings?.title ?? "Charter request"}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {formatTime(booking.scheduled_start)} · {booking.customer_name}, party
          of {booking.party_size}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {booking.customer_email}
          {booking.customer_phone ? ` · ${booking.customer_phone}` : ""}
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
        {canStart && (
          <form action={startBookingTripAction}>
            <input name="booking_id" type="hidden" value={booking.id} />
            <button className="btn-primary-ledger h-9 rounded-md px-3 text-xs font-bold uppercase tracking-[0.08em]">
              Start trip
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function BookingManagement({
  blockoffs,
  bookings,
  calendarDays,
  createBookingBlockoffAction,
  createBookingWindowAction,
  createTripOfferingAction,
  month,
  offerings,
  startBookingTripAction,
  stationName,
  updateBookingStatusAction,
  windows,
}: Readonly<{
  blockoffs: BookingBlockoff[];
  bookings: Booking[];
  calendarDays: BookingCalendarDay[];
  createBookingBlockoffAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  createBookingWindowAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  createTripOfferingAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  month: string;
  offerings: TripOffering[];
  startBookingTripAction: (formData: FormData) => Promise<void>;
  stationName: string | null;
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
  const [blockoffState, blockoffAction, blockoffPending] = useActionState(
    createBookingBlockoffAction,
    initialState,
  );
  const [daylightOnly, setDaylightOnly] = useState(true);
  const [businessHours, setBusinessHours] = useState(false);
  const visibleSlotCount = useMemo(
    () => calendarDays.reduce((total, day) => total + day.slots.length, 0),
    [calendarDays],
  );

  return (
    <div className="space-y-6">
      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">Availability</p>
            <h2 className="mt-2 text-xl font-semibold">Month at a glance</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {month} · {visibleSlotCount} generated slots · station{" "}
              {stationName || "not selected"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white/60 px-3 py-2 text-sm font-semibold">
              <input
                checked={daylightOnly}
                onChange={(event) => setDaylightOnly(event.target.checked)}
                type="checkbox"
              />
              Daylight-only
            </label>
            <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white/60 px-3 py-2 text-sm font-semibold">
              <input
                checked={businessHours}
                onChange={(event) => setBusinessHours(event.target.checked)}
                type="checkbox"
              />
              Business-hours
            </label>
          </div>
        </div>
        <p className="mt-3 rounded-md bg-[#efe2c6]/70 px-3 py-2 text-sm text-[#6f6048]">
          Tide Watcher filters are planning context only in this tranche. They
          do not block customer requests yet.
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-7">
          {calendarDays.map((day) => (
            <CalendarDay day={day} key={day.date} />
          ))}
        </div>
      </section>

      <section className="ledger-card rounded-lg p-4">
        <p className="ledger-label text-sm font-semibold">Bookings</p>
        <h2 className="mt-2 text-xl font-semibold">Requests and launch sheet</h2>
        {bookings.length === 0 ? (
          <p className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
            No booking requests in this month yet.
          </p>
        ) : (
          <div className="mt-4">
            {bookings.map((booking) => (
              <BookingRow
                booking={booking}
                key={booking.id}
                startBookingTripAction={startBookingTripAction}
                updateBookingStatusAction={updateBookingStatusAction}
              />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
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
            <input className={inputClass} name="duration_minutes" placeholder="240 minutes" type="number" />
            <input className={inputClass} name="base_price" placeholder="650" type="number" />
            <input className={inputClass} name="max_guests" placeholder="4 guests" type="number" />
            <input className={inputClass} name="charter_type" placeholder="inshore" />
          </div>
          <FormMessage state={offeringState} />
          <button
            className="btn-primary-ledger mt-4 h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
            disabled={offeringPending}
          >
            {offeringPending ? "Saving..." : "Add offering"}
          </button>
        </form>

        <form action={windowAction} className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Weekly hours</p>
          <h2 className="mt-2 text-xl font-semibold">Open a recurring slot.</h2>
          <div className="mt-4 grid gap-3">
            <select className={inputClass} name="trip_offering_id">
              <option value="">Choose offering</option>
              {offerings.map((offering) => (
                <option key={offering.id} value={offering.id}>
                  {offering.title}
                </option>
              ))}
            </select>
            <select className={inputClass} name="weekday">
              {weekdays.map((weekday, index) => (
                <option key={weekday} value={index + 1}>
                  {weekday}
                </option>
              ))}
            </select>
            <input className={inputClass} name="start_time" type="time" />
            <input className={inputClass} name="end_time" type="time" />
            <input className={inputClass} name="label" placeholder="Morning trip" />
          </div>
          <FormMessage state={windowState} />
          <button
            className="btn-primary-ledger mt-4 h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
            disabled={windowPending}
          >
            {windowPending ? "Saving..." : "Add hours"}
          </button>
        </form>

        <form action={blockoffAction} className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Block-offs</p>
          <h2 className="mt-2 text-xl font-semibold">Close a date window.</h2>
          <div className="mt-4 grid gap-3">
            <input className={inputClass} name="date" type="date" />
            <input className={inputClass} name="start_time" type="time" />
            <input className={inputClass} name="end_time" type="time" />
            <input className={inputClass} name="reason" placeholder="Maintenance, family day, weather hold" />
          </div>
          <FormMessage state={blockoffState} />
          <button
            className="btn-primary-ledger mt-4 h-11 rounded-md px-4 text-sm font-semibold disabled:bg-slate-400"
            disabled={blockoffPending}
          >
            {blockoffPending ? "Saving..." : "Add block-off"}
          </button>
        </form>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Active windows</p>
          {windows.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              Add an offering and weekly hours to open the public request page.
            </p>
          ) : (
            <div className="mt-3 grid gap-2">
              {windows.map((window) => (
                <div className="rounded-md border border-slate-200 bg-white/55 p-3 text-sm" key={window.id}>
                  <p className="font-semibold">
                    {window.trip_offerings?.title ?? "Trip offering"}
                  </p>
                  <p className="mt-1 text-slate-600">
                    {weekdays[window.weekday]} at {window.start_time.slice(0, 5)}
                    {window.end_time ? `-${window.end_time.slice(0, 5)}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Blocked windows</p>
          {blockoffs.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No active block-offs.</p>
          ) : (
            <div className="mt-3 grid gap-2">
              {blockoffs.map((blockoff) => (
                <div className="rounded-md border border-slate-200 bg-white/55 p-3 text-sm" key={blockoff.id}>
                  <p className="font-semibold">
                    {formatTime(blockoff.starts_at)} - {formatTime(blockoff.ends_at)}
                  </p>
                  <p className="mt-1 text-slate-600">
                    {blockoff.reason || "Unavailable"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
