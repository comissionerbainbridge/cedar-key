"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  Booking,
  BookingCalendarDay,
  BookingReminder,
  BookingWindow,
  CalendarCrewMember,
  RegionNoaaStation,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const inputClass =
  "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";
const textareaClass =
  "min-h-20 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDateLong(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "full",
  }).format(new Date(`${value}T00:00:00`));
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}-01T00:00:00`));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatClock(value: string) {
  if (value.includes("T")) return formatTime(value);

  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(`2000-01-01T${value.slice(0, 5)}:00`));
}

function addMonths(value: string, offset: number) {
  const [year, monthIndex] = value.split("-").map(Number);
  const date = new Date(year, monthIndex - 1 + offset, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function weekdayLabel(value: number) {
  return weekdays[value] ?? "Weekly";
}

function calendarHref(month: string, stationId?: string | null) {
  const params = new URLSearchParams({ month });
  if (stationId) params.set("station", stationId);
  return `/calendar?${params.toString()}`;
}

function crewDisplayName(member: CalendarCrewMember) {
  return member.invited_name || member.invited_email || "Crew member";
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
    <label className="flex min-h-9 items-center gap-2 rounded-md border border-[#c8922e]/45 bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-700">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      {label}
    </label>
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

function CalendarDay({
  crewMembers,
  day,
  showAvailable,
  showBookings,
  showCrew,
  showMoon,
  showReminders,
  showUnavailable,
  showOperability,
  showSun,
  showTides,
  onSelect,
}: Readonly<{
  crewMembers: CalendarCrewMember[];
  day: BookingCalendarDay;
  showAvailable: boolean;
  showBookings: boolean;
  showCrew: boolean;
  showMoon: boolean;
  showReminders: boolean;
  showUnavailable: boolean;
  showOperability: boolean;
  showSun: boolean;
  showTides: boolean;
  onSelect: () => void;
}>) {
  const publishedSlots = showAvailable
    ? day.slots.filter((slot) => slot.available)
    : [];
  const visibleBookings = showBookings ? day.bookings : [];
  const visibleBlockoffs = showUnavailable ? day.blockoffs : [];
  const visibleReminders = showReminders ? day.reminders : [];
  const dayNumber = new Date(`${day.date}T00:00:00`).getDate();
  const isBlocked = showUnavailable && day.fullyBlocked;
  const cellClass = isBlocked
    ? "border-slate-950 bg-slate-950 text-white"
    : "border-[#cdbb9a] bg-white/82 text-slate-950 hover:border-[#d97941]";

  return (
    <button
      className={`flex min-h-36 flex-col overflow-hidden border p-2 text-left transition focus:outline-none focus:ring-2 focus:ring-[#d97941] lg:min-h-40 ${cellClass}`}
      onClick={onSelect}
      type="button"
    >
      <div className="flex items-start justify-between gap-2">
        <span className={isBlocked ? "text-sm font-bold text-white" : "text-sm font-bold text-slate-950"}>
          {dayNumber}
        </span>
        {!isBlocked && publishedSlots.length > 0 && (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
            {publishedSlots.length}
          </span>
        )}
      </div>

      {isBlocked ? (
        <div className="mt-2 rounded bg-white/10 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white">
          Blocked
        </div>
      ) : (
        <div className="mt-2 flex flex-1 flex-col gap-1">
          {publishedSlots.slice(0, 2).map((slot) => (
            <span
              className="truncate rounded bg-emerald-700 px-2 py-1 text-xs font-semibold text-white"
              key={`${slot.start}-${slot.tripOfferingId}`}
            >
              {formatTime(slot.start)} {slot.tripOfferingTitle}
            </span>
          ))}
          {visibleBlockoffs.slice(0, 1).map((blockoff) => (
            <span
              className="truncate rounded bg-slate-700 px-2 py-1 text-xs font-semibold text-white"
              key={blockoff.id}
            >
              {formatTime(blockoff.starts_at)} blocked
            </span>
          ))}
          {visibleBookings.slice(0, 2).map((booking) => (
            <span
              className="truncate rounded bg-[#d97941] px-2 py-1 text-xs font-semibold text-white"
              key={booking.id}
            >
              {formatTime(booking.scheduled_start)} {booking.status.replaceAll("_", " ")}
            </span>
          ))}
          {visibleReminders.slice(0, 2).map((reminder) => (
            <span
              className="truncate rounded bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900"
              key={reminder.id}
            >
              {reminder.due_at ? formatTime(reminder.due_at) : ""} {reminder.title}
            </span>
          ))}
          {(publishedSlots.length > 2 ||
            visibleBookings.length > 2 ||
            visibleBlockoffs.length > 1 ||
            visibleReminders.length > 2) && (
            <span className="text-xs font-semibold text-slate-500">
              +
              {Math.max(
                0,
                publishedSlots.length +
                  visibleBookings.length +
                  visibleBlockoffs.length +
                  visibleReminders.length -
                  5,
              )}{" "}
              more
            </span>
          )}
          <div className="mt-auto grid gap-1 pt-2 text-[11px] leading-4 text-slate-600">
            {showCrew && (
              <span>
                {crewMembers.length > 0
                  ? `${crewMembers.length} crew on roster - schedule unassigned`
                  : "No crew scheduled"}
              </span>
            )}
            {showSun && (
              <span>
                Sun {formatTime(day.tideContext.sunrise)} /{" "}
                {formatTime(day.tideContext.sunset)}
              </span>
            )}
            {showMoon && (
              <span>
                {day.tideContext.moonPhase} {day.tideContext.moonIlluminationPercent}%
              </span>
            )}
            {showTides && (
              <span>
                H {formatTime(day.tideContext.highTides[0]?.time ?? day.tideContext.sunrise)} ·
                L {formatTime(day.tideContext.lowTides[0]?.time ?? day.tideContext.sunset)}
              </span>
            )}
            {showOperability && (
              <span>
                {day.tideContext.operabilitySummary.qualifyingWindows.length} operating window
              </span>
            )}
          </div>
        </div>
      )}
    </button>
  );
}

function DayActionModal({
  blockoffAction,
  blockoffPending,
  blockoffState,
  dateWindowAction,
  dateWindowPending,
  dateWindowState,
  deactivateBookingBlockoffAction,
  deactivateBookingDateWindowAction,
  deactivateBookingWindowAction,
  deactivateTripOfferingAction,
  offeringAction,
  offeringPending,
  offeringState,
  offerings,
  onClose,
  selectedDay,
  startBookingTripAction,
  updateBookingStatusAction,
  windowAction,
  windowPending,
  windows,
  windowState,
}: Readonly<{
  blockoffAction: (payload: FormData) => void;
  blockoffPending: boolean;
  blockoffState: BookingFormState;
  dateWindowAction: (payload: FormData) => void;
  dateWindowPending: boolean;
  dateWindowState: BookingFormState;
  deactivateBookingBlockoffAction: (formData: FormData) => Promise<void>;
  deactivateBookingDateWindowAction: (formData: FormData) => Promise<void>;
  deactivateBookingWindowAction: (formData: FormData) => Promise<void>;
  deactivateTripOfferingAction: (formData: FormData) => Promise<void>;
  offeringAction: (payload: FormData) => void;
  offeringPending: boolean;
  offeringState: BookingFormState;
  offerings: TripOffering[];
  onClose: () => void;
  selectedDay: BookingCalendarDay;
  startBookingTripAction: (formData: FormData) => Promise<void>;
  updateBookingStatusAction: (formData: FormData) => Promise<void>;
  windowAction: (payload: FormData) => void;
  windowPending: boolean;
  windows: BookingWindow[];
  windowState: BookingFormState;
}>) {
  const selectedWeekday = new Date(`${selectedDay.date}T00:00:00`).getDay();
  const weekdayWindows = windows.filter(
    (window) => window.active && window.weekday === selectedWeekday,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/45 px-3 py-4 backdrop-blur-sm">
      <div
        aria-modal="true"
        className="ledger-card w-full max-w-5xl rounded-lg p-4 shadow-2xl sm:p-5"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#cdbb9a] pb-3">
          <div>
            <p className="ledger-label text-sm font-semibold">Calendar action</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              {formatDateLong(selectedDay.date)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {selectedDay.tideContext.noaaStationName || "Station pending"} ·
              Sunrise {formatTime(selectedDay.tideContext.sunrise)} · Sunset{" "}
              {formatTime(selectedDay.tideContext.sunset)} ·{" "}
              {selectedDay.tideContext.moonPhase}, MI{" "}
              {selectedDay.tideContext.moonIlluminationPercent}%
            </p>
          </div>
          <button
            className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700 transition hover:border-[#d97941] hover:text-[#9f4e24]"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <section className="rounded-md border border-slate-200 bg-white/60 p-3">
            <details open>
              <summary className="cursor-pointer font-semibold text-slate-950">
                Publish one-time availability
              </summary>
              <form action={dateWindowAction} className="mt-3 grid gap-3">
                <input name="date" type="hidden" value={selectedDay.date} />
                <select className={inputClass} name="trip_offering_id" required>
                  <option value="">Choose charter type</option>
                  {offerings.map((offering) => (
                    <option key={offering.id} value={offering.id}>
                      {offering.title}
                    </option>
                  ))}
                </select>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className={inputClass} name="start_time" required step={900} type="time" />
                  <input className={inputClass} name="end_time" required step={900} type="time" />
                </div>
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
          </section>

          <section className="rounded-md border border-slate-200 bg-white/60 p-3">
            <details>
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
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input className={inputClass} name="start_time" required step={900} type="time" />
                    <input className={inputClass} name="end_time" required step={900} type="time" />
                  </div>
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
          </section>

          <section className="rounded-md border border-slate-200 bg-white/60 p-3">
            <details>
              <summary className="cursor-pointer font-semibold text-slate-950">
                Weekly default for this weekday
              </summary>
              <form action={windowAction} className="mt-3 grid gap-3">
                <select className={inputClass} name="trip_offering_id" required>
                  <option value="">Choose charter type</option>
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
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className={inputClass} name="start_time" required step={900} type="time" />
                  <input className={inputClass} name="end_time" step={900} type="time" />
                </div>
                <input className={inputClass} name="label" placeholder="Every Tuesday morning" />
                <FormMessage state={windowState} />
                <button
                  className="btn-secondary-ledger h-10 rounded-md px-3 text-sm font-semibold disabled:bg-slate-400"
                  disabled={windowPending}
                >
                  {windowPending ? "Saving..." : "Add recurring availability"}
                </button>
              </form>
              <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3">
                {weekdayWindows.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No active recurring windows for {weekdayLabel(selectedWeekday)}.
                  </p>
                ) : (
                  weekdayWindows.map((window) => (
                    <div
                      className="flex items-center justify-between gap-3 rounded-md border border-cyan-200 bg-cyan-50 p-2 text-sm text-cyan-950"
                      key={window.id}
                    >
                      <div>
                        <p className="font-semibold">
                          {weekdayLabel(window.weekday)} {formatClock(window.start_time)}
                          {window.end_time ? ` - ${formatClock(window.end_time)}` : ""}
                        </p>
                        <p className="text-xs">
                          {window.trip_offerings?.title ?? "Recurring availability"}
                          {window.label ? ` - ${window.label}` : ""}
                        </p>
                      </div>
                      <form action={deactivateBookingWindowAction}>
                        <input name="booking_window_id" type="hidden" value={window.id} />
                        <button className="h-8 rounded-md border border-cyan-300 bg-white px-2 text-xs font-bold uppercase tracking-[0.08em] text-cyan-800 transition hover:border-red-300 hover:text-red-700">
                          Delete
                        </button>
                      </form>
                    </div>
                  ))
                )}
              </div>
            </details>
          </section>

          <section className="rounded-md border border-slate-200 bg-white/60 p-3">
            <details>
              <summary className="cursor-pointer font-semibold text-slate-950">
                Create new charter type
              </summary>
              <div className="mt-3 grid gap-2">
                {offerings.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Add reusable charter types to quick-select from the calendar.
                  </p>
                ) : (
                  offerings.map((offering) => (
                    <div
                      className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-2 text-sm"
                      key={offering.id}
                    >
                      <div>
                        <p className="font-semibold">{offering.title}</p>
                        <p className="text-xs text-slate-600">
                          {offering.duration_minutes} minutes
                          {offering.max_guests ? ` - ${offering.max_guests} guests` : ""}
                        </p>
                      </div>
                      <form action={deactivateTripOfferingAction}>
                        <input name="trip_offering_id" type="hidden" value={offering.id} />
                        <button className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-red-300 hover:text-red-700">
                          Delete
                        </button>
                      </form>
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
                  {offeringPending ? "Saving..." : "Save Charter Type"}
                </button>
              </form>
            </details>
          </section>
        </div>

        <section className="mt-4 rounded-md border border-slate-200 bg-white/60 p-3">
          <p className="ledger-label text-sm font-semibold">Day sheet</p>
          {selectedDay.slots.length === 0 &&
            selectedDay.bookings.length === 0 &&
            selectedDay.blockoffs.length === 0 && (
              <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                Nothing published, requested, or blocked for this date yet.
              </p>
            )}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {selectedDay.slots.map((slot) => (
              <div
                className={`rounded-md border p-2 text-sm ${
                  slot.sourceType === "date_window"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-cyan-200 bg-cyan-50 text-cyan-950"
                }`}
                key={`${slot.sourceType}-${slot.sourceId}-${slot.start}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {formatTime(slot.start)} - {slot.tripOfferingTitle}
                    </p>
                    <p className="text-xs">
                      {slot.sourceType === "date_window"
                        ? "One-time availability"
                        : "Recurring weekly availability"}
                      {!slot.available ? ` - ${slot.reason}` : ""}
                    </p>
                  </div>
                  <form
                    action={
                      slot.sourceType === "date_window"
                        ? deactivateBookingDateWindowAction
                        : deactivateBookingWindowAction
                    }
                  >
                    <input
                      name={
                        slot.sourceType === "date_window"
                          ? "booking_date_window_id"
                          : "booking_window_id"
                      }
                      type="hidden"
                      value={slot.sourceId}
                    />
                    <button className="h-8 rounded-md border border-white/70 bg-white px-2 text-xs font-bold uppercase tracking-[0.08em] transition hover:border-red-300 hover:text-red-700">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))}
            {selectedDay.blockoffs.map((blockoff) => (
              <div
                className="rounded-md border border-slate-300 bg-slate-100 p-2 text-sm text-slate-700"
                key={blockoff.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {formatTime(blockoff.starts_at)} - {formatTime(blockoff.ends_at)}
                    </p>
                    <p className="text-xs">
                      Block-off{blockoff.reason ? ` - ${blockoff.reason}` : ""}
                    </p>
                  </div>
                  <form action={deactivateBookingBlockoffAction}>
                    <input name="booking_blockoff_id" type="hidden" value={blockoff.id} />
                    <button className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-red-300 hover:text-red-700">
                      Delete
                    </button>
                  </form>
                </div>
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
      </div>
    </div>
  );
}

export function BookingManagement({
  bookings,
  calendarDays,
  createBookingBlockoffAction,
  createBookingDateWindowAction,
  createBookingWindowAction,
  createTripOfferingAction,
  crewMembers,
  deactivateBookingBlockoffAction,
  deactivateBookingDateWindowAction,
  deactivateBookingWindowAction,
  deactivateTripOfferingAction,
  month,
  offerings,
  reminders,
  savedStationId,
  saveNoaaStationPreferenceAction,
  startBookingTripAction,
  station,
  stationOptions,
  updateBookingStatusAction,
  windows,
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
  crewMembers: CalendarCrewMember[];
  deactivateBookingBlockoffAction: (formData: FormData) => Promise<void>;
  deactivateBookingDateWindowAction: (formData: FormData) => Promise<void>;
  deactivateBookingWindowAction: (formData: FormData) => Promise<void>;
  deactivateTripOfferingAction: (formData: FormData) => Promise<void>;
  month: string;
  offerings: TripOffering[];
  reminders: BookingReminder[];
  savedStationId: string | null;
  saveNoaaStationPreferenceAction: (formData: FormData) => Promise<void>;
  startBookingTripAction: (formData: FormData) => Promise<void>;
  station: RegionNoaaStation | null;
  stationOptions: RegionNoaaStation[];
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
  const [dateWindowState, dateWindowAction, dateWindowPending] = useActionState(
    createBookingDateWindowAction,
    initialState,
  );
  const [blockoffState, blockoffAction, blockoffPending] = useActionState(
    createBookingBlockoffAction,
    initialState,
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedStationId, setSelectedStationId] = useState(station?.id ?? "");
  const [showAvailable, setShowAvailable] = useState(true);
  const [showUnavailable, setShowUnavailable] = useState(true);
  const [showBookings, setShowBookings] = useState(true);
  const [showSun, setShowSun] = useState(false);
  const [showMoon, setShowMoon] = useState(false);
  const [showTides, setShowTides] = useState(false);
  const [showOperability, setShowOperability] = useState(false);
  const [showCrew, setShowCrew] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const selectedDay = selectedDate
    ? calendarDays.find((day) => day.date === selectedDate) ?? null
    : null;
  const visibleSlotCount = useMemo(
    () =>
      calendarDays.reduce(
        (total, day) => total + day.slots.filter((slot) => slot.available).length,
        0,
      ),
    [calendarDays],
  );
  const leadingBlankCount = calendarDays[0]
    ? new Date(`${calendarDays[0].date}T00:00:00`).getDay()
    : 0;
  const previousMonth = addMonths(month, -1);
  const nextMonth = addMonths(month, 1);
  const todayMonth = currentMonth();
  const bookingCount = calendarDays.reduce(
    (total, day) => total + day.bookings.length,
    0,
  );
  const selectDate = (date: string) => {
    window.scrollTo({ top: 0 });
    setSelectedDate(date);
  };
  const stationName = station?.station_name ?? "Station not selected";
  const previewHref = calendarHref(month, selectedStationId || station?.id);
  const previewStation = () => {
    window.location.href = previewHref;
  };

  return (
    <div className="space-y-4">
      <section className="ledger-card rounded-lg p-3 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="ledger-label text-xs font-semibold">Booking calendar</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-950">
              {formatMonth(month)} - {stationName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {visibleSlotCount} captain-published slot
              {visibleSlotCount === 1 ? "" : "s"} - {bookingCount} booking
              {bookingCount === 1 ? "" : "s"} or request
              {bookingCount === 1 ? "" : "s"} - {reminders.length} reminder
              {reminders.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-[#d97941] hover:text-[#9f4e24]"
              href={calendarHref(previousMonth, station?.id)}
            >
              Previous
            </Link>
            <Link
              className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-[#d97941] hover:text-[#9f4e24]"
              href={calendarHref(todayMonth, station?.id)}
            >
              Today
            </Link>
            <Link
              className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-[#d97941] hover:text-[#9f4e24]"
              href={calendarHref(nextMonth, station?.id)}
            >
              Next
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="ledger-card rounded-lg p-3 sm:p-4">
          <p className="ledger-label text-xs font-semibold">Calendar filters</p>
          <form action={saveNoaaStationPreferenceAction} className="mt-3 grid gap-3">
            <input name="month" type="hidden" value={month} />
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              NOAA station
              <select
                className={inputClass}
                name="region_noaa_station_id"
                onChange={(event) => setSelectedStationId(event.target.value)}
                value={selectedStationId}
              >
                {stationOptions.length === 0 ? (
                  <option value="">No stations available</option>
                ) : (
                  stationOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.station_name}
                    </option>
                  ))
                )}
              </select>
            </label>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                className="btn-secondary-ledger h-10 rounded-md px-3 text-sm font-semibold"
                onClick={previewStation}
                type="button"
              >
                Preview station
              </button>
              <button className="btn-primary-ledger h-10 rounded-md px-3 text-sm font-semibold">
                Save default
              </button>
            </div>
            {savedStationId === station?.id && (
              <p className="text-xs font-semibold text-emerald-700">
                Saved as business default.
              </p>
            )}
          </form>

          <div className="mt-5 grid gap-2 border-t border-[#cdbb9a] pt-4">
            <LayerToggle
              checked={showAvailable}
              label="Available"
              onChange={setShowAvailable}
            />
            <LayerToggle
              checked={showUnavailable}
              label="Unavailable"
              onChange={setShowUnavailable}
            />
            <LayerToggle
              checked={showBookings}
              label="Booked"
              onChange={setShowBookings}
            />
            <LayerToggle checked={showSun} label="Sun" onChange={setShowSun} />
            <LayerToggle checked={showMoon} label="Moon" onChange={setShowMoon} />
            <LayerToggle checked={showTides} label="Tides" onChange={setShowTides} />
            <LayerToggle
              checked={showOperability}
              label="Operating"
              onChange={setShowOperability}
            />
            <LayerToggle checked={showCrew} label="Crew" onChange={setShowCrew} />
            <LayerToggle
              checked={showReminders}
              label="Reminders"
              onChange={setShowReminders}
            />
          </div>

          <div className="mt-5 grid gap-3 border-t border-[#cdbb9a] pt-4 text-sm text-slate-700">
            <div>
              <p className="font-semibold text-slate-950">Crew roster</p>
              <p className="mt-1 text-xs leading-5">
                {crewMembers.length > 0
                  ? `${crewMembers.map(crewDisplayName).join(", ")}. Schedule assignments are not set yet.`
                  : "No active crew roster yet."}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-950">Reminders</p>
              <p className="mt-1 text-xs leading-5">
                {reminders.length} open or snoozed reminder
                {reminders.length === 1 ? "" : "s"} due this month.
              </p>
            </div>
          </div>
        </aside>

        <section className="ledger-card overflow-hidden rounded-lg">
          <div className="hidden grid-cols-7 border-b border-[#cdbb9a] bg-[#f8f3e8]/92 text-center text-xs font-bold uppercase tracking-[0.08em] text-slate-600 lg:grid">
            {weekdays.map((weekday) => (
              <div className="border-r border-[#d8c8aa] px-2 py-2 last:border-r-0" key={weekday}>
                {weekday}
              </div>
            ))}
          </div>
          <div className="grid gap-2 p-2 sm:grid-cols-2 lg:grid-cols-7 lg:gap-0 lg:p-0">
            {Array.from({ length: leadingBlankCount }).map((_, index) => (
              <div
                aria-hidden="true"
                className="hidden min-h-40 border border-[#d8c8aa] bg-white/35 lg:block"
                key={`blank-${index}`}
              />
            ))}
            {calendarDays.map((day) => (
              <CalendarDay
                crewMembers={crewMembers}
                day={day}
                key={day.date}
                onSelect={() => selectDate(day.date)}
                showAvailable={showAvailable}
                showBookings={showBookings}
                showCrew={showCrew}
                showMoon={showMoon}
                showOperability={showOperability}
                showReminders={showReminders}
                showSun={showSun}
                showTides={showTides}
                showUnavailable={showUnavailable}
              />
            ))}
          </div>
        </section>
      </div>

      {bookings.length > 0 && (
        <section className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">Booking requests</p>
          <h2 className="mt-2 text-xl font-semibold">Captain review queue</h2>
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
        </section>
      )}

      {selectedDay && (
        <DayActionModal
          blockoffAction={blockoffAction}
          blockoffPending={blockoffPending}
          blockoffState={blockoffState}
          dateWindowAction={dateWindowAction}
          dateWindowPending={dateWindowPending}
          dateWindowState={dateWindowState}
          deactivateBookingBlockoffAction={deactivateBookingBlockoffAction}
          deactivateBookingDateWindowAction={deactivateBookingDateWindowAction}
          deactivateBookingWindowAction={deactivateBookingWindowAction}
          deactivateTripOfferingAction={deactivateTripOfferingAction}
          offeringAction={offeringAction}
          offeringPending={offeringPending}
          offeringState={offeringState}
          offerings={offerings}
          onClose={() => setSelectedDate(null)}
          selectedDay={selectedDay}
          startBookingTripAction={startBookingTripAction}
          updateBookingStatusAction={updateBookingStatusAction}
          windowAction={windowAction}
          windowPending={windowPending}
          windows={windows}
          windowState={windowState}
        />
      )}
    </div>
  );
}
