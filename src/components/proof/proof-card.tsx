import Link from "next/link";
import type { ProofTrip } from "@/lib/proof/proof-library-service";

type ProofCardProps = {
  trip: ProofTrip;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export function ProofCard({ trip }: ProofCardProps) {
  return (
    <article className="ledger-card overflow-hidden rounded-lg">
      {trip.heroMedia?.signedUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={trip.heroMedia.originalFilename}
          className="aspect-video w-full bg-slate-100 object-cover"
          decoding="async"
          loading="lazy"
          src={trip.heroMedia.signedUrl}
        />
      ) : (
        <div className="flex aspect-video items-center justify-center bg-slate-100 text-sm font-medium text-slate-500">
          No proof image
        </div>
      )}
      <div className="p-4">
        <p className="text-sm font-semibold text-cyan-700">
          {formatDate(trip.trip_date)}
        </p>
        <h2 className="mt-1 text-xl font-semibold">
          {trip.trip_type} from {trip.launch_location}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {trip.catchEntries.length > 0
            ? trip.catchEntries
                .map((entry) => `${entry.quantity} ${entry.species}`)
                .join(", ")
            : trip.actual_species || trip.target_species || "Species not added"}
        </p>
        {trip.success_summary && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-700">
            {trip.success_summary}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
            {trip.vessels?.name ?? "Vessel"}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
            {trip.mediaCount} media
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
            {trip.generatedContentCount} drafts
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-600">
            {trip.posting_status.replace("_", " ")}
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link
            className="flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold btn-primary-ledger"
            href={`/trips/${trip.id}`}
          >
            Open trip
          </Link>
          <Link
            className="flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
            href={`/trips/${trip.id}#content-package`}
          >
            Reuse trip
          </Link>
        </div>
      </div>
    </article>
  );
}
