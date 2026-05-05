import Link from "next/link";
import { BookingManagement } from "@/components/bookings/booking-management";
import {
  createBookingWindowAction,
  createTripOfferingAction,
  updateBookingStatusAction,
} from "@/lib/bookings/actions";
import {
  getBookings,
  getBookingWindows,
  getTripOfferings,
} from "@/lib/services/booking-service";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { getTrips } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

const plannedItems = [
  "Bookings and availability",
  "Promotional opportunities",
  "Strong tide windows",
  "Special trip planner",
  "Future Tide Watcher Calendar integration",
];

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function CalendarPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const businessContext = await getActiveBusinessContext(supabase, user.id);
  const [trips, offerings, windows, bookings] = await Promise.all([
    getTrips(supabase, user.id),
    businessContext
      ? getTripOfferings(supabase, businessContext.business.id)
      : Promise.resolve([]),
    businessContext
      ? getBookingWindows(supabase, businessContext.business.id)
      : Promise.resolve([]),
    businessContext
      ? getBookings(supabase, businessContext.business.id)
      : Promise.resolve([]),
  ]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const bookedTrips = trips
    .filter((trip) => new Date(`${trip.trip_date}T00:00:00`) >= today)
    .sort(
      (firstTrip, secondTrip) =>
        new Date(`${firstTrip.trip_date}T00:00:00`).getTime() -
        new Date(`${secondTrip.trip_date}T00:00:00`).getTime(),
    )
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Booking Calendar
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          Booking requests without becoming a booking platform.
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-slate-600">
          Booking Calendar starts with lightweight booking requests, availability
          windows, and completed-trip handoff. It is still intentionally not a
          FareHarbor replacement.
        </p>
        {businessContext && (
          <Link
            className="btn-primary-ledger mt-5 inline-flex h-11 items-center rounded-md px-4 text-sm font-semibold"
            href={`/book/${businessContext.business.slug}`}
          >
            Open public booking page
          </Link>
        )}
      </section>

      {businessContext && (
        <BookingManagement
          bookings={bookings}
          createBookingWindowAction={createBookingWindowAction}
          createTripOfferingAction={createTripOfferingAction}
          offerings={offerings}
          updateBookingStatusAction={updateBookingStatusAction}
          windows={windows}
        />
      )}

      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Booked trips</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Upcoming trips stay first so the itinerary behaves like a working
              day sheet before it becomes a planning tool.
            </p>
          </div>
          <Link
            className="flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold btn-primary-ledger"
            href="/trips/new"
          >
            Add trip
          </Link>
        </div>
        {bookedTrips.length === 0 ? (
          <p className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600">
            No upcoming booked trips are logged yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200">
            {bookedTrips.map((trip) => (
              <Link
                className="flex flex-col gap-2 py-4 transition hover:text-cyan-800 sm:flex-row sm:items-center sm:justify-between"
                href={`/trips/${trip.id}`}
                key={trip.id}
              >
                <div>
                  <p className="font-semibold text-slate-950">
                    {formatDate(trip.trip_date)} - {trip.trip_type}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {trip.launch_location}
                  </p>
                </div>
                <div className="text-sm text-slate-600 sm:text-right">
                  <p>{trip.vessels?.name ?? "Vessel not set"}</p>
                  <p>{trip.customers?.display_name ?? "No customer attached"}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="ledger-card rounded-lg p-4">
        <h2 className="text-xl font-semibold">Planned scope</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {plannedItems.map((item) => (
            <div
              className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700"
              key={item}
            >
              {item}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
