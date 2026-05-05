import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentGenerateForm } from "@/components/content/content-generate-form";
import { GeneratedContentPanel } from "@/components/content/generated-content-panel";
import { MediaUploadForm } from "@/components/media/media-upload-form";
import { TripMediaGallery } from "@/components/media/trip-media-gallery";
import { CaptainLogForm } from "@/components/trip-intelligence/captain-log-form";
import { PromptResponsesForm } from "@/components/trip-intelligence/prompt-responses-form";
import { TripConditionsForm } from "@/components/trip-intelligence/trip-conditions-form";
import { generateAllContentAction } from "@/lib/content/actions";
import { uploadTripMediaAction } from "@/lib/media/actions";
import { getCaptainLogForTrip } from "@/lib/services/captain-log-service";
import { getCatchEntriesForTrip } from "@/lib/services/catch-entry-service";
import { getGeneratedContentForTrip } from "@/lib/services/generated-content-service";
import { getMediaAssetsWithSignedUrls } from "@/lib/services/media-service";
import { getPublishedPostsForTrip } from "@/lib/services/published-post-service";
import {
  getActivePromptQuestions,
  getPromptResponsesForTrip,
} from "@/lib/services/prompt-service";
import { getTripConditionsForTrip } from "@/lib/services/trip-condition-service";
import { getTripById } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";
import {
  saveCaptainLogAction,
  savePromptResponsesAction,
  saveTripConditionsAction,
} from "@/lib/trip-intelligence/actions";

type TripDetailPageProps = {
  params: Promise<{ tripId: string }>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function DetailItem({
  label,
  href,
  value,
}: Readonly<{
  href?: string;
  label: string;
  value?: number | string | null;
}>) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>
      {href && value ? (
        <Link className="mt-1 block text-base font-medium text-cyan-800" href={href}>
          {value}
        </Link>
      ) : (
        <p className="mt-1 text-base text-slate-900">{value || "Not added"}</p>
      )}
    </div>
  );
}

export default async function TripDetailPage({ params }: TripDetailPageProps) {
  const { tripId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [
    trip,
    mediaAssets,
    drafts,
    catchEntries,
    captainLog,
    tripConditions,
    promptQuestions,
    promptResponses,
    publishedPosts,
  ] = await Promise.all([
    getTripById(supabase, user.id, tripId),
    getMediaAssetsWithSignedUrls(supabase, user.id, tripId),
    getGeneratedContentForTrip(supabase, user.id, tripId),
    getCatchEntriesForTrip(supabase, user.id, tripId),
    getCaptainLogForTrip(supabase, user.id, tripId),
    getTripConditionsForTrip(supabase, user.id, tripId),
    getActivePromptQuestions(supabase),
    getPromptResponsesForTrip(supabase, user.id, tripId),
    getPublishedPostsForTrip(supabase, user.id, tripId),
  ]);

  if (!trip) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="page-hero flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link className="text-sm font-medium text-cyan-800" href="/proof-library">
            Back to trip ledger
          </Link>
          <p className="mt-4 ledger-label text-sm font-semibold">
            Trip detail
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            {trip.trip_type} on {formatDate(trip.trip_date)}
          </h1>
          <p className="mt-2 text-base leading-7 text-slate-600">
            {trip.launch_location}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            className="flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold btn-primary-ledger"
            href={`/trips/${trip.id}/catch`}
          >
            Enter catch
          </Link>
          <Link
            className="flex h-12 items-center justify-center rounded-md px-5 text-base font-semibold btn-secondary-ledger"
            href={`/trips/${trip.id}/edit`}
          >
            Edit trip
          </Link>
        </div>
      </section>

      <section className="grid gap-3 ledger-card rounded-lg p-4 sm:grid-cols-3">
        <DetailItem label="Vessel" value={trip.vessels?.name} />
        <DetailItem
          href={trip.customer_id ? `/customers/${trip.customer_id}` : undefined}
          label="Customer"
          value={trip.customers?.display_name}
        />
        <DetailItem label="Party size" value={trip.party_size} />
        <DetailItem label="Target species" value={trip.target_species} />
        <DetailItem label="Actual species" value={trip.actual_species} />
        <DetailItem
          label="Posting status"
          value={trip.posting_status.replace("_", " ")}
        />
      </section>

      <MediaUploadForm action={uploadTripMediaAction} tripId={trip.id} />
      <TripMediaGallery assets={mediaAssets} tripId={trip.id} />

      <section className="ledger-card rounded-lg p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="ledger-label text-sm font-semibold">
              Catch log
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Confirmed catch data.
            </h2>
          </div>
          <Link
            className="flex h-11 items-center justify-center rounded-md px-4 text-sm font-semibold btn-secondary-ledger"
            href={`/trips/${trip.id}/catch`}
          >
            Enter catch
          </Link>
        </div>
        {catchEntries.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-slate-600">
            No structured catch entries yet. Add species counts here so the
            ledger, content drafts, and future badges can use confirmed data.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {catchEntries.map((entry) => (
              <div
                className="rounded-md border border-slate-200 bg-slate-50 p-3"
                key={entry.id}
              >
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
                  ]
                    .filter(Boolean)
                    .join(" - ") || "Details optional"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <CaptainLogForm
        action={saveCaptainLogAction}
        captainLog={captainLog}
        tripId={trip.id}
      />
      <TripConditionsForm
        action={saveTripConditionsAction}
        conditions={tripConditions}
        tripId={trip.id}
      />
      <PromptResponsesForm
        action={savePromptResponsesAction}
        questions={promptQuestions}
        responses={promptResponses}
        tripId={trip.id}
      />

      <ContentGenerateForm action={generateAllContentAction} tripId={trip.id} />
      <GeneratedContentPanel
        drafts={drafts}
        mediaAssets={mediaAssets}
        publishedPosts={publishedPosts}
        tripId={trip.id}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="ledger-card rounded-lg p-4">
          <h2 className="text-xl font-semibold">Trip proof notes</h2>
          <div className="mt-4 space-y-4">
            <DetailItem label="Success summary" value={trip.success_summary} />
            <DetailItem label="Notable moments" value={trip.notable_moments} />
            <DetailItem label="Internal notes" value={trip.internal_notes} />
          </div>
        </div>
        <div className="ledger-card rounded-lg p-4">
          <h2 className="text-xl font-semibold">Conditions</h2>
          <div className="mt-4 space-y-4">
            <DetailItem label="Weather" value={trip.weather_notes} />
            <DetailItem label="Water" value={trip.water_notes} />
            <DetailItem label="Tide" value={trip.tide_notes} />
          </div>
        </div>
      </section>
    </div>
  );
}
