"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import type { BookingFormState } from "@/lib/bookings/actions";
import type {
  AvailabilitySlot,
  BookingCalendarDay,
  TripOffering,
} from "@/lib/services/booking-service";

const initialState: BookingFormState = {};
const inputClass =
  "h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(new Date(`${date}T00:00:00`));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function SlotButton({
  onSelect,
  selected,
  slot,
}: Readonly<{
  onSelect: () => void;
  selected: boolean;
  slot: AvailabilitySlot;
}>) {
  return (
    <button
      className={`rounded-md border px-3 py-2 text-left text-sm transition ${
        selected
          ? "border-[#f0b429] bg-[#071827] text-white"
          : slot.available
            ? "border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-500"
            : "border-slate-200 bg-slate-100 text-slate-500"
      }`}
      disabled={!slot.available}
      onClick={onSelect}
      type="button"
    >
      <span className="block font-semibold">{formatTime(slot.start)}</span>
      <span className="mt-1 block text-xs">
        {slot.tripOfferingTitle}
        {!slot.available && slot.reason ? ` · ${slot.reason}` : ""}
      </span>
    </button>
  );
}

export function PublicBookingForm({
  action,
  businessSlug,
  calendarDays,
  offerings,
  signedIn,
  userEmail,
  userName,
}: Readonly<{
  action: (
    previousState: BookingFormState,
    formData: FormData,
  ) => Promise<BookingFormState>;
  businessSlug: string;
  calendarDays: BookingCalendarDay[];
  offerings: TripOffering[];
  signedIn: boolean;
  userEmail: string | null;
  userName: string | null;
}>) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const slots = useMemo(
    () => calendarDays.flatMap((day) => day.slots).filter((slot) => slot.available),
    [calendarDays],
  );
  const [selectedSlotKey, setSelectedSlotKey] = useState(
    slots[0] ? `${slots[0].start}-${slots[0].tripOfferingId}` : "",
  );
  const selectedSlot =
    slots.find((slot) => `${slot.start}-${slot.tripOfferingId}` === selectedSlotKey) ??
    slots[0];
  const selectedOffering = offerings.find(
    (offering) => offering.id === selectedSlot?.tripOfferingId,
  );
  const selectedDurationMinutes = selectedSlot
    ? Math.max(
        1,
        Math.round(
          (new Date(selectedSlot.end).getTime() -
            new Date(selectedSlot.start).getTime()) /
            60000,
        ),
      )
    : (selectedOffering?.duration_minutes ?? 240);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="ledger-card rounded-lg p-4">
        <p className="ledger-label text-sm font-semibold">Available slots</p>
        <h2 className="mt-2 text-xl font-semibold">
          Choose captain-published availability.
        </h2>
        <div className="mt-4 grid gap-3">
          {calendarDays.map((day) => {
            const daySlots = day.slots.filter((slot) => slot.available);
            if (daySlots.length === 0) return null;

            return (
              <div className="rounded-md border border-slate-200 bg-white/50 p-3" key={day.date}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">
                      {formatDate(day.date)}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Sunrise {formatTime(day.tideContext.sunrise)} · Sunset{" "}
                      {formatTime(day.tideContext.sunset)} ·{" "}
                      {day.tideContext.moonPhase}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#efe2c6] px-2 py-1 text-xs font-bold text-[#6f6048]">
                    {day.tideContext.noaaStationName || "Station pending"}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {daySlots.map((slot) => (
                    <SlotButton
                      key={`${slot.start}-${slot.tripOfferingId}`}
                      onSelect={() =>
                        setSelectedSlotKey(`${slot.start}-${slot.tripOfferingId}`)
                      }
                      selected={
                        selectedSlotKey === `${slot.start}-${slot.tripOfferingId}`
                      }
                      slot={slot}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          {slots.length === 0 && (
            <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-600">
              No captain-published availability is open yet.
            </p>
          )}
        </div>
      </section>

      <form action={formAction} className="ledger-card rounded-lg p-4 sm:p-5">
        <input name="business_slug" type="hidden" value={businessSlug} />
        <input
          name="date"
          type="hidden"
          value={selectedSlot?.date ?? ""}
        />
        <input
          name="duration_minutes"
          type="hidden"
          value={selectedDurationMinutes}
        />
        <input
          name="start_time"
          type="hidden"
          value={selectedSlot ? selectedSlot.start.slice(11, 16) : ""}
        />
        <input
          name="trip_offering_id"
          type="hidden"
          value={selectedSlot?.tripOfferingId ?? ""}
        />
        <p className="ledger-label text-sm font-semibold">Request trip</p>
        <h2 className="mt-2 text-xl font-semibold">
          {selectedSlot
            ? `${formatDate(selectedSlot.date)} at ${formatTime(selectedSlot.start)}`
            : "Choose a slot"}
        </h2>
        {selectedOffering?.description && (
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {selectedOffering.description}
          </p>
        )}
        {!signedIn && (
          <div className="mt-4 rounded-md border border-[#c8922e]/50 bg-[#efe2c6]/80 p-4">
            <p className="text-sm leading-6 text-[#6f6048]">
              Sign in or create an Angler account to request this trip. Your
              request will live in CatchLedger and connect to your captain&apos;s
              customer list.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                className="btn-primary-ledger inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href="/sign-in"
              >
                Sign in
              </Link>
              <Link
                className="btn-secondary-ledger inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href="/sign-up"
              >
                Create Angler account
              </Link>
            </div>
          </div>
        )}
        <div className="mt-4 grid gap-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Name</span>
            <input
              className={`${inputClass} mt-2`}
              defaultValue={userName ?? ""}
              name="customer_name"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input
              className={`${inputClass} mt-2`}
              defaultValue={userEmail ?? ""}
              name="customer_email"
              required
              type="email"
            />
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
          <label className="block">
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
          className="btn-primary-ledger mt-5 h-12 w-full rounded-md px-5 text-base font-semibold disabled:bg-slate-400"
          disabled={pending || !signedIn || !selectedSlot}
        >
          {pending ? "Sending..." : "Request trip"}
        </button>
      </form>
    </div>
  );
}
