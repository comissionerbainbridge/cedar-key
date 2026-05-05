import Link from "next/link";
import { notFound } from "next/navigation";
import { BoatMediaCaptureForm } from "@/components/trips/boat-media-capture-form";
import { CaptureNotesForm } from "@/components/trips/capture-notes-form";
import { CaptureRemote } from "@/components/trips/capture-remote";
import { EndTripButton } from "@/components/trips/end-trip-button";
import { VoiceNoteRecorder } from "@/components/trips/voice-note-recorder";
import { uploadTripMediaAction } from "@/lib/media/actions";
import { getCaptainLogForTrip } from "@/lib/services/captain-log-service";
import { getMediaAssetsWithSignedUrls } from "@/lib/services/media-service";
import { getTripById } from "@/lib/services/trip-service";
import { getVoiceNotesForTrip } from "@/lib/services/voice-note-service";
import { createClient } from "@/lib/supabase/server";
import {
  saveCaptainLogAction,
  uploadVoiceNoteAction,
} from "@/lib/trip-intelligence/actions";
import { endLiveTripAction } from "@/lib/trips/actions";

type TripCapturePageProps = {
  params: Promise<{ tripId: string }>;
};

function formatTripDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function TripCapturePage({ params }: TripCapturePageProps) {
  const { tripId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [trip, captainLog, mediaAssets, voiceNotes] = await Promise.all([
    getTripById(supabase, user.id, tripId),
    getCaptainLogForTrip(supabase, user.id, tripId),
    getMediaAssetsWithSignedUrls(supabase, user.id, tripId),
    getVoiceNotesForTrip(supabase, user.id, tripId),
  ]);

  if (!trip) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-[#f0b429]/45 bg-[#071827]/95 p-4 text-[#f8f3e8] shadow-[0_18px_45px_rgba(7,24,39,0.28)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="inline-flex rounded-full border border-[#d97941] bg-[#d97941] px-3 py-1 text-xs font-black uppercase tracking-[0.08em] text-white">
              Live
            </p>
            <h1 className="mt-3 text-2xl font-black leading-tight">
              {trip.vessels?.name || "Trip"}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#efe2c6]">
              {formatTripDate(trip.trip_date)}
            </p>
          </div>
          <Link
            className="rounded-md border border-[#c8922e]/70 px-3 py-2 text-xs font-bold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]"
            href={`/trips/${trip.id}`}
          >
            Details
          </Link>
        </div>
      </section>

      <CaptureRemote
        cameraPanel={
          <BoatMediaCaptureForm
            action={uploadTripMediaAction}
            tripId={trip.id}
          />
        }
        catchHref={`/trips/${trip.id}/catch`}
        mediaCount={mediaAssets.length}
        notesPanel={
          <CaptureNotesForm
            action={saveCaptainLogAction}
            captainLog={captainLog}
            tripId={trip.id}
          />
        }
        tripDetailHref={`/trips/${trip.id}`}
        voiceCount={voiceNotes.length}
        voicePanel={
          <VoiceNoteRecorder
            action={uploadVoiceNoteAction}
            tripId={trip.id}
            voiceNoteCount={voiceNotes.length}
          />
        }
      />

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-red-300/40 bg-[#071827]/95 px-3 pt-3 shadow-[0_-14px_32px_rgba(7,24,39,0.28)] backdrop-blur"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-6xl">
          <EndTripButton action={endLiveTripAction} tripId={trip.id} />
        </div>
      </div>
    </div>
  );
}
