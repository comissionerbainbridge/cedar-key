"use client";

import { useActionState, useMemo, useState } from "react";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  Booking,
  BookingCalendarDay,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const inputClass =
  "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";
const textareaClass =
  "min-h-20 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateLong(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "full",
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

function LayerToggle({
  checked,
  label,
  onChange,
}: Readonly<{
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}>) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-700">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      {label}
    </label>
  );
}

function CalendarDay({
  day,
  selected,
  showMoon,
  showOperability,
  showSun,
  showTides,
  onSelect,
}: Readonly<{
  day: BookingCalendarDay;
  selected: boolean;
  showMoon: boolean;
  showOperability: boolean;
  showSun: boolean;
  showTides: boolean;
  onSelect: () => void;
}>) {
  const publishedCount = day.slots.filter((slot) => slot.available).length;
  const blockedClass = day.fullyBlocked
    ? "border-slate-950 bg-slate-950 text-white"
    : selected
      ? "border-[#d97941] bg-[#fff7e6]"
      : "border-slate-200 bg-white/75 hover:border-[#d97941]/70";

  return (
    <button
      className={`min-h-44 rounded-md border p-3 text-left transition ${blockedClass}`}
      onClick={onSelect}
      type="button"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={day.fullyBlocked ? "text-lg font-semibold text-white" : "text-lg font-semibold text-slate-950"}>
            {formatDate(day.date)}
          </p>
          <p className={day.fullyBlocked ? "text-xs font-bold uppercase tracking-[0.08em] text-slate-300" : "text-xs font-bold uppercase tracking-[0.08em] text-slate-500"}>
            {day.fullyBlocked
              ? "Blacked out"
              : `${publishedCount} published`}
          </p>
        </div>
        {showMoon && !day.fullyBlocked && (
          <span className="rounded-full bg-[#efe2c6] px-2 py-1 text-[10px] font-bold text-[#6f6048]">
            MI {day.tideContext.moonIlluminationPercent}%
          </span>
        )}
      </div>

      {!day.fullyBlocked && (
        <div className="mt-3 grid gap-2 text-xs text-slate-600">
          {showSun && (
            <p>
              Sunrise {formatTime(day.tideContext.sunrise)} - Sunset{" "}
              {formatTime(day.tideContext.sunset)}
            </p>
          )}
          {showMoon && <p>{day.tideContext.moonPhase}</p>}
          {showTides && (
            <>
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
            </>
          )}
          {showOperability && (
            <p>{day.tideContext.operabilitySummary.qualifyingWindows.length} planning window</p>
          )}
        </div>
      )}

      <div className="mt-3 space-y-2">
        {day.slots.slice(0, 2).map((slot) => (
          <div
            className={`rounded-md border px-2 py-1 text-xs font-semibold ${
              slot.available
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-100 text-slate-500"
            }`}
            key={`${slot.start}-${slot.tripOfferingId}`}
          >
            {formatTime(slot.start)} - {slot.tripOfferingTitle}
          </div>
        ))}
        {day.bookings.slice(0, 2).map((booking) => (
          <div
            className="rounded-md border border-[#d97941]/30 bg-[#d97941]/10 px-2 py-1 text-xs font-semibold text-[#9f4e24]"
            key={booking.id}
          >
            {formatTime(booking.scheduled_start)} - {booking.status.replaceAll("_", " ")}
          </div>
        ))}
      </div>
    </button>
  );
}

function BookingRow({
  booking,
  compact = false,
  startBookingTripAction,
  updateBookingStatusAction,
}: Readonly<{
  booking: Booking;
  compact?: boolean;
  startBookingTripAction: (formData: FormData) => Promise<void>;
  updateBookingStatusAction: (formData: FormData) => Promise<void>;
}>) {
  const canStart = booking.status === "confirmed";

  return (
    <div className="grid gap-3 border-t border-slate-200 py-4">
      <div>
        <p className="font-semibold text-slate-950">
          {booking.trip_offerings?.title ?? "Charter request"}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {formatTime(booking.scheduled_start)} - {booking.customer_name}, party
          of {booking.party_size}
        </p>
        {!compact && (
          <p className="mt-1 text-sm text-slate-600">
            {booking.customer_email}
            {booking.customer_phone ? ` - ${booking.customer_phone}` : ""}
          </p>
        )}
        <p className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
          {booking.status.replaceAll("_", " ")}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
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

function DayPanel({
  blockoffAction,
  blockoffPending,
  blockoffState,
  dateWindowAction,
  dateWindowPending,
  dateWindowState,
  offeringAction,
  offeringPending,
  offeringState,
  offerings,
  selectedDay,
  startBookingTripAction,
  updateBookingStatusAction,
  windowAction,
  windowPending,
  windowState,
}: Readonly<{
  blockoffAction: (payload: FormData) => void;
  blockoffPending: boolean;
  blockoffState: BookingFormState;
  dateWindowAction: (payload: FormData) => void;
  dateWindowPending: boolean;
  dateWindowState: BookingFormState;
  offeringAction: (payload: FormData) => void;
  offeringPending: boolean;
  offeringState: BookingFormState;
  offerings: TripOffering[];
  selectedDay: BookingCalendarDay;
  startBookingTripAction: (formData: FormData) => Promise<void>;
  updateBookingStatusAction: (formData: FormData) => Promise<void>;
  windowAction: (payload: FormData) => void;
  windowPending: boolean;
  windowState: BookingFormState;
}>) {
  const selectedWeekday = new Date(`${selectedDay.date}T00:00:00`).getDay();

  return (
    <aside className="ledger-card rounded-lg p-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-auto">
      <p className="ledger-label text-sm font-semibold">Selected day</p>
      <h2 className="mt-2 text-xl font-semibold">{formatDateLong(selectedDay.date)}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Publish captain-owned availability, block time, and review requests for
        this date without leaving the calendar.
      </p>

      <div className="mt-5 rounded-md border border-slate-200 bg-white/60 p-3">
        <p className="text-sm font-semibold text-slate-950">
          {selectedDay.tideContext.noaaStationName || "Station pending"}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Sunrise {formatTime(selectedDay.tideContext.sunrise)} - Sunset{" "}
          {formatTime(selectedDay.tideContext.sunset)}
        </p>
        <p className="text-xs leading-5 text-slate-600">
          {selectedDay.tideContext.moonPhase}, MI{" "}
          {selectedDay.tideContext.moonIlluminationPercent}%
        </p>
      </div>

      <details className="mt-5 rounded-md border border-slate-200 bg-white/55 p-3" open>
        <summary className="cursor-pointer font-semibold text-slate-950">
          Publish one-time availability
        </summary>
        <form action={dateWindowAction} className="mt-3 grid gap-3">
          <input name="date" type="hidden" value={selectedDay.date} />
          <select className={inputClass} name="trip_offering_id" required>
            <option value="">Choose charter offering</option>
            {offerings.map((offering) => (
              <option key={offering.id} value={offering.id}>
                {offering.title}
              </option>
            ))}
          </select>
          <input className={inputClass} name="start_time" required type="time" />
          <input className={inputClass} name="end_time" required type="time" />
          <input className={inputClass} name="label" placeholder="Morning trip" />
          <FormMessage state={dateWindowState} />
          <button
            className="btn-primary-ledger h-10 rounded-md px-3 text-sm font-semibold disabled:bg-slate-400"
            disabled={dateWindowPending}
          >
            {dateWindowPending ? "Publishing..." : "Publish availability"}
          </button>
        </form>
      </details>

      <details className="mt-3 rounded-md border border-slate-200 bg-white/55 p-3">
        <summary className="cursor-pointer font-semibold text-slate-950">
          Block this date
        </summary>
        <div className="mt-3 grid gap-3">
          <form action={blockoffAction} className="grid gap-3">
            <input name="date" type="hidden" value={selectedDay.date} />
            <input name="full_day" type="hidden" value="true" />
            <input
              className={inputClass}
              name="reason"
              placeholder="Maintenance, weather hold, family day"
            />
            <FormMessage state={blockoffState} />
            <button
              className="h-10 rounded-md bg-slate-950 px-3 text-sm font-semibold text-white disabled:bg-slate-400"
              disabled={blockoffPending}
            >
              Black out full day
            </button>
          </form>
          <form action={blockoffAction} className="grid gap-3 border-t border-slate-200 pt-3">
            <input name="date" type="hidden" value={selectedDay.date} />
            <input className={inputClass} name="start_time" required type="time" />
            <input className={inputClass} name="end_time" required type="time" />
            <input
              className={inputClass}
              name="reason"
              placeholder="Partial hold reason"
            />
            <button className="btn-secondary-ledger h-10 rounded-md px-3 text-sm font-semibold">
              Block partial window
            </button>
          </form>
        </div>
      </details>

      <details className="mt-3 rounded-md border border-slate-200 bg-white/55 p-3">
        <summary className="cursor-pointer font-semibold text-slate-950">
          Weekly default for this weekday
        </summary>
        <form action={windowAction} className="mt-3 grid gap-3">
          <select className={inputClass} name="trip_offering_id" required>
            <option value="">Choose offering</option>
            {offerings.map((offering) => (
              <option key={offering.id} value={offering.id}>
                {offering.title}
              </option>
            ))}
          </select>
          <select className={inputClass} defaultValue={selectedWeekday + 1} name="weekday">
            {weekdays.map((weekday, index) => (
              <option key={weekday} value={index + 1}>
                {weekday}
              </option>
            ))}
          </select>
          <input className={inputClass} name="start_time" required type="time" />
          <input className={inputClass} name="end_time" type="time" />
          <input className={inputClass} name="label" placeholder="Every Tuesday morning" />
          <FormMessage state={windowState} />
          <button
            className="btn-secondary-ledger h-10 rounded-md px-3 text-sm font-semibold disabled:bg-slate-400"
            disabled={windowPending}
          >
            {windowPending ? "Saving..." : "Add recurring availability"}
          </button>
        </form>
      </details>

      <details className="mt-3 rounded-md border border-slate-200 bg-white/55 p-3">
        <summary className="cursor-pointer font-semibold text-slate-950">
          Manage default offerings
        </summary>
        <div className="mt-3 grid gap-2">
          {offerings.length === 0 ? (
            <p className="text-sm text-slate-600">
              Add reusable charter options to quick-select from the calendar.
            </p>
          ) : (
            offerings.map((offering) => (
              <div className="rounded-md border border-slate-200 bg-white p-2 text-sm" key={offering.id}>
                <p className="font-semibold">{offering.title}</p>
                <p className="text-xs text-slate-600">
                  {offering.duration_minutes} minutes
                  {offering.max_guests ? ` - ${offering.max_guests} guests` : ""}
                </p>
              </div>
            ))
          )}
        </div>
        <form action={offeringAction} className="mt-3 grid gap-3 border-t border-slate-200 pt-3">
          <input className={inputClass} name="title" placeholder="Half-Day Inshore Charter" />
          <textarea
            className={textareaClass}
            name="description"
            placeholder="Family-friendly inshore redfish and trout trip."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputClass} name="duration_minutes" placeholder="240 minutes" type="number" />
            <input className={inputClass} name="base_price" placeholder="650" type="number" />
            <input className={inputClass} name="max_guests" placeholder="4 guests" type="number" />
            <input className={inputClass} name="charter_type" placeholder="inshore" />
          </div>
          <FormMessage state={offeringState} />
          <button
            className="btn-primary-ledger h-10 rounded-md px-3 text-sm font-semibold disabled:bg-slate-400"
            disabled={offeringPending}
          >
            {offeringPending ? "Saving..." : "Add default offering"}
          </button>
        </form>
      </details>

      <section className="mt-5">
        <p className="ledger-label text-sm font-semibold">Day sheet</p>
        {selectedDay.slots.length === 0 &&
          selectedDay.bookings.length === 0 &&
          selectedDay.blockoffs.length === 0 && (
            <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
              Nothing published, requested, or blocked for this date yet.
            </p>
          )}
        <div className="mt-3 grid gap-2">
          {selectedDay.slots.map((slot) => (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-2 text-sm text-emerald-900" key={`${slot.start}-${slot.tripOfferingId}`}>
              <p className="font-semibold">{formatTime(slot.start)} - {slot.tripOfferingTitle}</p>
              <p className="text-xs">{slot.available ? "Published availability" : slot.reason}</p>
            </div>
          ))}
          {selectedDay.blockoffs.map((blockoff) => (
            <div className="rounded-md border border-slate-300 bg-slate-100 p-2 text-sm text-slate-700" key={blockoff.id}>
              <p className="font-semibold">
                {formatTime(blockoff.starts_at)} - {formatTime(blockoff.ends_at)}
              </p>
              <p className="text-xs">{blockoff.reason || "Unavailable"}</p>
            </div>
          ))}
        </div>
        <div className="mt-2">
          {selectedDay.bookings.map((booking) => (
            <BookingRow
              booking={booking}
              compact
              key={booking.id}
              startBookingTripAction={startBookingTripAction}
              updateBookingStatusAction={updateBookingStatusAction}
            />
          ))}
        </div>
      </section>
    </aside>
  );
}

export function BookingManagement({
  bookings,
  calendarDays,
  createBookingBlockoffAction,
  createBookingDateWindowAction,
  createBookingWindowAction,
  createTripOfferingAction,
  month,
  offerings,
  startBookingTripAction,
  stationName,
  updateBookingStatusAction,
}: Readonly<{
  bookings: Booking[];
  calendarDays: BookingCalendarDay[];
  createBookingBlockoffAction: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  createBookingDateWindowAction: (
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
}>) {
  const [offeringState, offeringAction, offeringPending] = useActionState(
    createTripOfferingAction,
    initialState,
  );
  const [windowState, windowAction, windowPending] = useActionState(
    createBookingWindowAction,
    initialState,
  );
  const [dateWindowState, dateWindowAction, dateWindowPending] = useActionState(
    createBookingDateWindowAction,
    initialState,
  );
  const [blockoffState, blockoffAction, blockoffPending] = useActionState(
    createBookingBlockoffAction,
    initialState,
  );
  const [selectedDate, setSelectedDate] = useState(calendarDays[0]?.date ?? "");
  const [showSun, setShowSun] = useState(true);
  const [showMoon, setShowMoon] = useState(true);
  const [showTides, setShowTides] = useState(true);
  const [showOperability, setShowOperability] = useState(false);
  const selectedDay =
    calendarDays.find((day) => day.date === selectedDate) ?? calendarDays[0];
  const visibleSlotCount = useMemo(
    () =>
      calendarDays.reduce(
        (total, day) => total + day.slots.filter((slot) => slot.available).length,
        0,
      ),
    [calendarDays],
  );

  if (!selectedDay) {
    return (
      <section className="ledger-card rounded-lg p-4">
        <p className="text-sm text-slate-600">Calendar data is not available.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">Captain calendar</p>
            <h2 className="mt-2 text-xl font-semibold">Published availability</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {month} - {visibleSlotCount} available captain-published slot
              {visibleSlotCount === 1 ? "" : "s"} - station{" "}
              {stationName || "not selected"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <LayerToggle checked={showSun} label="Sun" onChange={setShowSun} />
            <LayerToggle checked={showMoon} label="Moon" onChange={setShowMoon} />
            <LayerToggle checked={showTides} label="Tides" onChange={setShowTides} />
            <LayerToggle
              checked={showOperability}
              label="Operating windows"
              onChange={setShowOperability}
            />
          </div>
        </div>
        <p className="mt-3 rounded-md bg-[#efe2c6]/70 px-3 py-2 text-sm text-[#6f6048]">
          Planning layers are captain-only context. Anglers only see the
          availability you publish.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
          {calendarDays.map((day) => (
            <CalendarDay
              day={day}
              key={day.date}
              onSelect={() => setSelectedDate(day.date)}
              selected={day.date === selectedDay.date}
              showMoon={showMoon}
              showOperability={showOperability}
              showSun={showSun}
              showTides={showTides}
            />
          ))}
        </div>
      </section>

      <DayPanel
        blockoffAction={blockoffAction}
        blockoffPending={blockoffPending}
        blockoffState={blockoffState}
        dateWindowAction={dateWindowAction}
        dateWindowPending={dateWindowPending}
        dateWindowState={dateWindowState}
        offeringAction={offeringAction}
        offeringPending={offeringPending}
        offeringState={offeringState}
        offerings={offerings}
        selectedDay={selectedDay}
        startBookingTripAction={startBookingTripAction}
        updateBookingStatusAction={updateBookingStatusAction}
        windowAction={windowAction}
        windowPending={windowPending}
        windowState={windowState}
      />

      <section className="ledger-card rounded-lg p-4 xl:col-span-2">
        <p className="ledger-label text-sm font-semibold">Booking requests</p>
        <h2 className="mt-2 text-xl font-semibold">Captain review queue</h2>
        {bookings.length === 0 ? (
          <p className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
            No Angler booking requests in this month yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-2 lg:grid-cols-2">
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
    </div>
  );
}
