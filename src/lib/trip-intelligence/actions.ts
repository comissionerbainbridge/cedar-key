"use server";

import { revalidatePath } from "next/cache";
import { upsertCaptainLog } from "@/lib/services/captain-log-service";
import { replacePromptResponsesForTrip } from "@/lib/services/prompt-service";
import { upsertTripConditions } from "@/lib/services/trip-condition-service";
import { getTripById } from "@/lib/services/trip-service";
import { createVoiceNote } from "@/lib/services/voice-note-service";
import { TRIP_MEDIA_BUCKET } from "@/lib/services/media-service";
import { createClient } from "@/lib/supabase/server";

export type TripIntelligenceActionState = {
  error?: string;
  message?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length > 0 ? value : null;
}

function sanitizeFilename(filename: string) {
  const cleaned = filename
    .replaceAll("\\", "-")
    .replaceAll("/", "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return cleaned || "voice-note.webm";
}

function buildVoiceNotePath(
  userId: string,
  tripId: string,
  originalFilename: string,
) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${userId}/${tripId}/voice/${id}-${sanitizeFilename(originalFilename)}`;
}

function nullableNumber(formData: FormData, key: string) {
  const value = text(formData, key);

  if (!value) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`${key.replaceAll("_", " ")} must be a number.`);
  }

  return parsed;
}

function stationSelectionMethod(formData: FormData) {
  const value = text(formData, "noaa_station_selection_method");
  const allowed = new Set(["nearest", "captain_preferred", "manual"]);

  return (allowed.has(value) ? value : "manual") as
    | "captain_preferred"
    | "manual"
    | "nearest";
}

async function requireTrip(formData: FormData) {
  const tripId = text(formData, "trip_id");

  if (!tripId) {
    throw new Error("Missing trip id.");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving trip details.");
  }

  const trip = await getTripById(supabase, user.id, tripId);

  if (!trip) {
    throw new Error("Trip not found.");
  }

  return { supabase, tripId, userId: user.id };
}

export async function saveCaptainLogAction(
  _previousState: TripIntelligenceActionState,
  formData: FormData,
): Promise<TripIntelligenceActionState> {
  try {
    const { supabase, tripId, userId } = await requireTrip(formData);

    await upsertCaptainLog(supabase, {
      text_notes: nullableText(formData, "text_notes"),
      trip_id: tripId,
      user_id: userId,
    });

    revalidatePath(`/trips/${tripId}`);
    return { message: "Captain's Log saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save Captain's Log.",
    };
  }
}

export async function uploadVoiceNoteAction(formData: FormData) {
  const { supabase, tripId, userId } = await requireTrip(formData);
  const file = formData.get("voice_note");
  const durationValue = text(formData, "duration_seconds");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Record or choose an audio note before saving.");
  }

  if (!file.type.startsWith("audio/") && file.type !== "video/webm") {
    throw new Error("Voice note must be an audio recording.");
  }

  const originalFilename = file.name || "voice-note.webm";
  const storagePath = buildVoiceNotePath(userId, tripId, originalFilename);
  const { error: uploadError } = await supabase.storage
    .from(TRIP_MEDIA_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type || "audio/webm",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const duration = Number(durationValue);
  await createVoiceNote(supabase, {
    user_id: userId,
    trip_id: tripId,
    storage_bucket: TRIP_MEDIA_BUCKET,
    storage_path: storagePath,
    original_filename: originalFilename,
    duration_seconds: Number.isFinite(duration) && duration > 0 ? duration : null,
    transcript_status: "not_started",
  });

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/capture`);
}

export async function saveTripConditionsAction(
  _previousState: TripIntelligenceActionState,
  formData: FormData,
): Promise<TripIntelligenceActionState> {
  try {
    const { supabase, tripId, userId } = await requireTrip(formData);

    await upsertTripConditions(supabase, {
      ai_condition_summary: nullableText(formData, "ai_condition_summary"),
      barometric_pressure: nullableNumber(formData, "barometric_pressure"),
      captain_bait_activity: nullableText(formData, "captain_bait_activity"),
      captain_condition_corrections: nullableText(
        formData,
        "captain_condition_corrections",
      ),
      captain_current_notes: nullableText(formData, "captain_current_notes"),
      captain_fish_behavior: nullableText(formData, "captain_fish_behavior"),
      captain_pattern_notes: nullableText(formData, "captain_pattern_notes"),
      captain_water_clarity: nullableText(formData, "captain_water_clarity"),
      captain_wind_chop: nullableText(formData, "captain_wind_chop"),
      moon_illumination_percent: nullableNumber(
        formData,
        "moon_illumination_percent",
      ),
      moon_phase: nullableText(formData, "moon_phase"),
      noaa_station_id: nullableText(formData, "noaa_station_id"),
      noaa_station_name: nullableText(formData, "noaa_station_name"),
      noaa_station_selection_method: stationSelectionMethod(formData),
      tide_height_feet: nullableNumber(formData, "tide_height_feet"),
      tide_stage: nullableText(formData, "tide_stage"),
      trip_id: tripId,
      user_id: userId,
      water_temperature_f: nullableNumber(formData, "water_temperature_f"),
      weather_summary: nullableText(formData, "weather_summary"),
      wind_direction: nullableText(formData, "wind_direction"),
      wind_speed_mph: nullableNumber(formData, "wind_speed_mph"),
    });

    revalidatePath(`/trips/${tripId}`);
    return { message: "Trip conditions saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save conditions.",
    };
  }
}

export async function savePromptResponsesAction(
  _previousState: TripIntelligenceActionState,
  formData: FormData,
): Promise<TripIntelligenceActionState> {
  try {
    const { supabase, tripId, userId } = await requireTrip(formData);
    const questionIds = formData.getAll("prompt_question_id");
    const responseValues = formData.getAll("text_response");

    const responses = questionIds
      .map((questionId, index) => {
        if (typeof questionId !== "string") {
          return null;
        }

        const responseValue = responseValues[index];
        const textResponse =
          typeof responseValue === "string" ? responseValue.trim() : "";

        if (!textResponse) {
          return null;
        }

        return {
          prompt_question_id: questionId,
          response_type: "text" as const,
          text_response: textResponse,
          trip_id: tripId,
          user_id: userId,
        };
      })
      .filter((response): response is NonNullable<typeof response> =>
        Boolean(response),
      );

    await replacePromptResponsesForTrip({
      responses,
      supabase,
      tripId,
      userId,
    });

    revalidatePath(`/trips/${tripId}`);
    return { message: "Prompt answers saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save prompt answers.",
    };
  }
}
