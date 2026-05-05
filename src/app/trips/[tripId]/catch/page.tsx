import Link from "next/link";
import { notFound } from "next/navigation";
import { CatchEntryForm } from "@/components/catch/catch-entry-form";
import {
  createCatchEntriesAction,
  deleteCatchEntryAction,
} from "@/lib/catch/actions";
import { getCatchEntriesForTrip } from "@/lib/services/catch-entry-service";
import { getTripById } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

type CatchPageProps = {
  params: Promise<{ tripId: string }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function CatchPage({ params }: CatchPageProps) {
  const { tripId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [trip, catchEntries] = await Promise.all([
    getTripById(supabase, user.id, tripId),
    getCatchEntriesForTrip(supabase, user.id, tripId),
  ]);

  if (!trip) {
    notFound();
  }

  const totalFish = catchEntries.reduce(
    (sum, entry) => sum + entry.quantity,
    0,
  );

  return (
    <div className="space-y-6">
      <section className="page-hero flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            className="text-sm font-medium text-cyan-800"
            href={`/trips/${trip.id}`}
          >
            Back to trip
          </Link>
          <p className="mt-4 ledger-label text-sm font-semibold">
            Catch log
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Enter catch.</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
            {trip.trip_type} on {formatDate(trip.trip_date)} from{" "}
            {trip.launch_location}
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Documented catches can include supporting photos. CatchLedger keeps
            exact locations private by default and avoids claiming physical
            verification.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white/55 px-4 py-3">
          <p className="text-sm font-medium text-slate-500">Logged total</p>
          <p className="mt-1 text-2xl font-semibold text-slate-950">
            {totalFish} fish
          </p>
        </div>
      </section>

      {catchEntries.length > 0 && (
        <section className="ledger-card rounded-lg p-4">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Saved catches
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Documented trip record.
            </h2>
          </div>
          <div className="mt-4 divide-y divide-slate-200">
            {catchEntries.map((entry) => (
              <div
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                key={entry.id}
              >
                <div>
                  <p className="text-lg font-semibold text-slate-950">
                    {entry.quantity} {entry.species}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {[
                      entry.estimated_weight
                        ? `${entry.estimated_weight} lb estimate`
                        : null,
                      entry.estimated_length_inches
                        ? `${entry.estimated_length_inches} in estimate`
                        : null,
                      entry.keep_release_status !== "unknown"
                        ? entry.keep_release_status
                        : null,
                      entry.bait_used ? `bait: ${entry.bait_used}` : null,
                      entry.lure_used ? `lure: ${entry.lure_used}` : null,
                      entry.gear_or_technique,
                      entry.notes,
                    ]
                      .filter(Boolean)
                      .join(" - ") || "No extra details"}
                  </p>
                  {entry.photo_ids.length > 0 && (
                    <p className="mt-2 inline-flex rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-emerald-700">
                      Photo-supported ({entry.photo_ids.length})
                    </p>
                  )}
                </div>
                <form action={deleteCatchEntryAction}>
                  <input name="entry_id" type="hidden" value={entry.id} />
                  <input name="trip_id" type="hidden" value={trip.id} />
                  <button className="h-10 rounded-md border border-red-200 px-4 text-sm font-semibold text-red-700">
                    Delete
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <CatchEntryForm action={createCatchEntriesAction} tripId={trip.id} />
      </section>
    </div>
  );
}
