import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicBookingForm } from "@/components/bookings/public-booking-form";
import { requestBookingAction } from "@/lib/bookings/actions";
import {
  getBookingWindows,
  getPublicBookingBusiness,
  getTripOfferings,
} from "@/lib/services/booking-service";
import { createClient } from "@/lib/supabase/server";

export default async function PublicBookingPage({
  params,
}: Readonly<{
  params: Promise<{ businessSlug: string }>;
}>) {
  const { businessSlug } = await params;
  const supabase = await createClient();
  const business = await getPublicBookingBusiness(supabase, businessSlug);

  if (!business) {
    notFound();
  }

  const [offerings, windows] = await Promise.all([
    getTripOfferings(supabase, business.id),
    getBookingWindows(supabase, business.id),
  ]);
  const activeOfferings = offerings.filter((offering) => offering.active);
  const activeWindows = windows.filter((window) => window.active);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto w-full max-w-5xl px-4 py-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8922e]/50 pb-4">
          <Link className="brand-wordmark text-2xl font-bold text-[#123047]" href="/">
            CatchLedger
          </Link>
          <div className="flex gap-2">
            <Link
              className="btn-secondary-ledger inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold"
              href="/sign-in"
            >
              Sign In
            </Link>
          </div>
        </header>

        <section className="py-8">
          <p className="ledger-label text-sm font-semibold">Booking request</p>
          <h1 className="mt-3 text-4xl font-semibold text-[#123047]">
            {business.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Request a charter time below. The captain will confirm availability
            before the trip is locked in.
          </p>
        </section>

        {activeOfferings.length === 0 || activeWindows.length === 0 ? (
          <section className="ledger-card rounded-lg p-5">
            <h2 className="text-xl font-semibold">Booking requests are not open yet.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This captain has not published trip offerings and availability
              windows in CatchLedger yet.
            </p>
          </section>
        ) : (
          <PublicBookingForm
            action={requestBookingAction}
            businessSlug={business.slug}
            offerings={activeOfferings}
            windows={activeWindows}
          />
        )}
      </div>
    </main>
  );
}
