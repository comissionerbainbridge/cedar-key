import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicBookingForm } from "@/components/bookings/public-booking-form";
import { requestBookingAction } from "@/lib/bookings/actions";
import {
  getAvailabilityCalendar,
  getPublicBookingBusiness,
} from "@/lib/services/booking-service";
import { getProfile, getProfileDisplayName } from "@/lib/services/profile-service";
import { createClient } from "@/lib/supabase/server";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default async function PublicBookingPage({
  params,
}: Readonly<{
  params: Promise<{ businessSlug: string }>;
}>) {
  const { businessSlug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const business = await getPublicBookingBusiness(supabase, businessSlug);

  if (!business) notFound();

  const [profile, calendar] = await Promise.all([
    user ? getProfile(supabase, user.id) : Promise.resolve(null),
    getAvailabilityCalendar({
      businessId: business.id,
      month: currentMonth(),
      primaryRegionId: business.primary_region_id,
      supabase,
    }),
  ]);
  const activeOfferings = calendar.offerings.filter((offering) => offering.active);
  const activeSlots = calendar.days.flatMap((day) =>
    day.slots.filter((slot) => slot.available),
  );

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8922e]/50 pb-4">
          <Link className="brand-wordmark text-2xl font-bold text-[#123047]" href="/">
            CatchLedger
          </Link>
          <div className="flex gap-2">
            {user ? (
              <Link
                className="btn-secondary-ledger inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href="/dashboard"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                className="btn-secondary-ledger inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold"
                href="/sign-in"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <section className="py-8">
          <p className="ledger-label text-sm font-semibold">Booking request</p>
          <h1 className="mt-3 text-4xl font-semibold text-[#123047]">
            {business.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Choose an available charter window. Tide, sunrise, sunset, and moon
            context are shown for planning, while the captain still confirms the
            request before the trip is locked in.
          </p>
          <p className="mt-3 text-sm font-semibold text-cyan-800">
            Station: {calendar.station?.station_name ?? "not selected"} ·{" "}
            {activeSlots.length} open slot{activeSlots.length === 1 ? "" : "s"} this month
          </p>
        </section>

        {activeOfferings.length === 0 || activeSlots.length === 0 ? (
          <section className="ledger-card rounded-lg p-5">
            <h2 className="text-xl font-semibold">Booking requests are not open yet.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This captain has not published available charter windows in
              CatchLedger yet.
            </p>
          </section>
        ) : (
          <PublicBookingForm
            action={requestBookingAction}
            businessSlug={business.slug}
            calendarDays={calendar.days}
            offerings={activeOfferings}
            signedIn={Boolean(user)}
            userEmail={user?.email ?? null}
            userName={user ? getProfileDisplayName(profile, user) : null}
          />
        )}
      </div>
    </main>
  );
}
