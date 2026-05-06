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
  saveNoaaStationPreferenceAction,
  startBookingTripAction,
  updateBookingStatusAction,
} from "@/lib/bookings/actions";
import { getAvailabilityCalendar } from "@/lib/services/booking-service";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { getBusinessesForRegion } from "@/lib/services/discovery-service";
import { getActiveRegions } from "@/lib/services/taxonomy-service";
import { createClient } from "@/lib/supabase/server";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function AnglerBookingDiscovery({
  supabase,
}: Readonly<{
  supabase: Awaited<ReturnType<typeof createClient>>;
}>) {
  const regions = await getActiveRegions(supabase);
  const regionCards = await Promise.all(
    regions.slice(0, 6).map(async (region) => ({
      businesses: await getBusinessesForRegion(supabase, region.id),
      region,
    })),
  );
  const businesses = regionCards.flatMap(({ businesses, region }) =>
    businesses.map((business) => ({ business, region })),
  );

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">Booking discovery</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Find captain-published availability.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Browse claimed CatchLedger charter businesses by region and request a
          published slot. Captains confirm the trip before it is locked in.
        </p>
      </section>

      {businesses.length > 0 ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map(({ business, region }) => (
            <Link
              className="ledger-card rounded-lg p-4 transition hover:border-cyan-700"
              href={`/book/${business.slug}`}
              key={business.id}
            >
              <p className="ledger-label text-xs font-semibold">
                {region.name}
              </p>
              <h2 className="mt-2 text-xl font-semibold">{business.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                View this captain&apos;s published booking availability.
              </p>
            </Link>
          ))}
        </section>
      ) : (
        <section className="ledger-card rounded-lg p-5">
          <h2 className="text-xl font-semibold">No published captains yet.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Check back soon as more charter businesses publish availability.
          </p>
        </section>
      )}

      <section className="ledger-card rounded-lg p-4">
        <h2 className="text-xl font-semibold">Browse by region</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {regions.map((region) => (
            <Link
              className="rounded-md border border-[#c8922e]/45 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-cyan-700 hover:text-cyan-800"
              href={`/regions/${region.slug}`}
              key={region.id}
            >
              {region.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default async function CalendarPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ month?: string; station?: string }>;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const businessContext = await getActiveBusinessContext(supabase, user.id);
  const { month: requestedMonth, station } = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(requestedMonth ?? "")
    ? requestedMonth!
    : currentMonth();

  if (!businessContext) {
    return <AnglerBookingDiscovery supabase={supabase} />;
  }

  const calendar = await getAvailabilityCalendar({
    businessId: businessContext.business.id,
    month,
    primaryRegionId: businessContext.business.primary_region_id,
    stationId: station,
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
        crewMembers={calendar.crewMembers}
        month={month}
        offerings={calendar.offerings}
        reminders={calendar.reminders}
        savedStationId={calendar.savedStationId}
        saveNoaaStationPreferenceAction={saveNoaaStationPreferenceAction}
        startBookingTripAction={startBookingTripAction}
        station={calendar.station}
        stationOptions={calendar.stationOptions}
        updateBookingStatusAction={updateBookingStatusAction}
        windows={calendar.windows}
      />
    </div>
  );
}
