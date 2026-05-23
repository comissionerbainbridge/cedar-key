import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerEditForm } from "@/components/customers/customer-edit-form";
import { updateCustomerAction } from "@/lib/customers/actions";
import {
  getCustomerById,
  getTasksForCustomer,
  getTripsForCustomer,
} from "@/lib/services/customer-service";
import { getMediaAssetsForCustomer } from "@/lib/services/media-service";
import { createClient } from "@/lib/supabase/server";

type CustomerDetailPageProps = {
  params: Promise<{ customerId: string }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function formatDueDate(date: string | null) {
  if (!date) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { customerId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [customer, trips, tasks, mediaAssets] = await Promise.all([
    getCustomerById(supabase, user.id, customerId),
    getTripsForCustomer(supabase, user.id, customerId),
    getTasksForCustomer(supabase, user.id, customerId),
    getMediaAssetsForCustomer(supabase, user.id, customerId),
  ]);

  if (!customer) {
    notFound();
  }

  const totalFish = trips.reduce(
    (sum, trip) =>
      sum +
      trip.catch_entries.reduce(
        (tripSum, entry) => tripSum + entry.quantity,
        0,
      ),
    0,
  );

  const speciesSummary = trips
    .flatMap((trip) => trip.catch_entries)
    .reduce<Record<string, number>>((summary, entry) => {
      summary[entry.species] = (summary[entry.species] ?? 0) + entry.quantity;
      return summary;
    }, {});

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <Link className="text-sm font-medium text-cyan-800" href="/customers">
          Back to customers
        </Link>
        <p className="mt-4 ledger-label text-sm font-semibold">
          Customer memory
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {customer.display_name}
        </h1>
        <p className="mt-2 text-base leading-7 text-slate-600">
          {customer.email || customer.phone || "Contact details not added yet"}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="ledger-card rounded-lg p-4">
          <p className="text-sm font-medium text-slate-500">Trips</p>
          <p className="mt-1 text-2xl font-semibold">{trips.length}</p>
        </div>
        <div className="ledger-card rounded-lg p-4">
          <p className="text-sm font-medium text-slate-500">Logged fish</p>
          <p className="mt-1 text-2xl font-semibold">{totalFish}</p>
        </div>
        <div className="ledger-card rounded-lg p-4">
          <p className="text-sm font-medium text-slate-500">Open reminders</p>
          <p className="mt-1 text-2xl font-semibold">
            {tasks.filter((task) => task.status === "open").length}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <CustomerEditForm
            action={updateCustomerAction}
            customer={customer}
          />

          <section className="ledger-card rounded-lg p-4">
            <p className="ledger-label text-sm font-semibold">
              Species history
            </p>
            <h2 className="mt-2 text-xl font-semibold">What they caught.</h2>
            {Object.keys(speciesSummary).length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                No structured catch data yet.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(speciesSummary).map(([species, quantity]) => (
                  <span
                    className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
                    key={species}
                  >
                    {quantity} {species}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="ledger-card rounded-lg p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="ledger-label text-sm font-semibold">
                  Media history
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  Photos and videos.
                </h2>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                {mediaAssets.length} file{mediaAssets.length === 1 ? "" : "s"}
              </span>
            </div>
            {mediaAssets.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                No media is linked to this customer yet. Upload media on one of
                their trips and it will appear here.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {mediaAssets.slice(0, 9).map((asset) => (
                  <Link
                    className="group overflow-hidden rounded-md border border-slate-200 bg-slate-50"
                    href={`/trips/${asset.trip_id}`}
                    key={asset.id}
                  >
                    {asset.media_type === "image" && asset.signedUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={asset.original_filename}
                        className="aspect-square w-full object-cover transition group-hover:scale-[1.02]"
                        decoding="async"
                        loading="lazy"
                        src={asset.signedUrl}
                      />
                    ) : (
                      <div className="flex aspect-square items-center justify-center px-3 text-center text-sm font-medium text-slate-500">
                        {asset.media_type === "video" ? "Video" : "Media"}
                      </div>
                    )}
                    <div className="border-t border-slate-200 bg-white p-2">
                      <p className="truncate text-xs font-semibold text-slate-700">
                        {asset.trips
                          ? formatDate(asset.trips.trip_date)
                          : "Trip media"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {asset.is_hero
                          ? "Crew"
                          : asset.is_best_shot
                            ? "Best catch"
                            : asset.trips?.trip_type || asset.original_filename}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {mediaAssets.length > 9 && (
              <p className="mt-3 text-sm text-slate-600">
                Showing the latest 9 media files. Open linked trips to view the
                full galleries.
              </p>
            )}
          </section>

          <section className="ledger-card rounded-lg p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="ledger-label text-sm font-semibold">
                  Trip history
                </p>
                <h2 className="mt-2 text-xl font-semibold">Linked trips.</h2>
              </div>
              <Link
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
                href="/trips/new"
              >
                New trip
              </Link>
            </div>
            {trips.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                No trips linked to this customer yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200">
                {trips.map((trip) => (
                  <Link
                    className="block py-4"
                    href={`/trips/${trip.id}`}
                    key={trip.id}
                  >
                    <p className="font-semibold text-slate-950">
                      {trip.trip_type} from {trip.launch_location}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatDate(trip.trip_date)}
                      {trip.vessels?.name ? ` - ${trip.vessels.name}` : ""}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {trip.catch_entries.length > 0
                        ? trip.catch_entries
                            .map((entry) => `${entry.quantity} ${entry.species}`)
                            .join(", ")
                        : trip.actual_species ||
                          trip.target_species ||
                          "No catch details logged"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="ledger-card rounded-lg p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="ledger-label text-sm font-semibold">
                  Reminders
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  Follow-up memory.
                </h2>
              </div>
              <Link
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
                href="/reminders"
              >
                Open reminders
              </Link>
            </div>
            {tasks.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                No reminders linked to this customer.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-200">
                {tasks.map((task) => (
                  <div className="py-4" key={task.id}>
                    <p className="font-semibold text-slate-950">
                      {task.title}
                    </p>
                    <p className="mt-1 text-sm capitalize text-slate-600">
                      {task.status} - {task.task_type.replaceAll("_", " ")}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Due: {formatDueDate(task.due_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
