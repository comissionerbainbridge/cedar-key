import Link from "next/link";
import { BookingManagement } from "@/components/bookings/booking-management";
import {
  createBookingBlockoffAction,
  createBookingDateWindowAction,
  createBookingWindowAction,
  createTripOfferingAction,
  deactivateBookingBlockoffAction,
  deactivateBookingDateWindowAction,
  deactivateBookingWindowAction,
  deactivateTripOfferingAction,
  startBookingTripAction,
  updateBookingStatusAction,
} from "@/lib/bookings/actions";
import { getAvailabilityCalendar } from "@/lib/services/booking-service";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { createClient } from "@/lib/supabase/server";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default async function CalendarPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ month?: string }>;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const businessContext = await getActiveBusinessContext(supabase, user.id);
  const { month: requestedMonth } = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(requestedMonth ?? "")
    ? requestedMonth!
    : currentMonth();

  if (!businessContext) {
    return (
      <div className="space-y-6">
        <section className="page-hero">
          <p className="ledger-label text-sm font-semibold">Booking Calendar</p>
          <h1 className="mt-2 text-3xl font-semibold">
            Create a charter business to open booking tools.
          </h1>
          <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
            Angler accounts can browse and book. Captains need a business
            workspace before publishing availability.
          </p>
          <Link
            className="btn-primary-ledger mt-5 inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
            href="/onboarding/business"
          >
            Create charter business
          </Link>
        </section>
      </div>
    );
  }

  const calendar = await getAvailabilityCalendar({
    businessId: businessContext.business.id,
    month,
    primaryRegionId: businessContext.business.primary_region_id,
    supabase,
  });

  return (
    <div className="relative left-1/2 w-[calc(100vw-1rem)] -translate-x-1/2 sm:w-[calc(100vw-2rem)]">
      <BookingManagement
        bookings={calendar.bookings}
        calendarDays={calendar.days}
        createBookingBlockoffAction={createBookingBlockoffAction}
        createBookingDateWindowAction={createBookingDateWindowAction}
        createBookingWindowAction={createBookingWindowAction}
        createTripOfferingAction={createTripOfferingAction}
        deactivateBookingBlockoffAction={deactivateBookingBlockoffAction}
        deactivateBookingDateWindowAction={deactivateBookingDateWindowAction}
        deactivateBookingWindowAction={deactivateBookingWindowAction}
        deactivateTripOfferingAction={deactivateTripOfferingAction}
        month={month}
        offerings={calendar.offerings}
        publicBookingHref={`/book/${businessContext.business.slug}`}
        startBookingTripAction={startBookingTripAction}
        stationName={calendar.station?.station_name ?? null}
        updateBookingStatusAction={updateBookingStatusAction}
        windows={calendar.windows}
      />
    </div>
  );
}
