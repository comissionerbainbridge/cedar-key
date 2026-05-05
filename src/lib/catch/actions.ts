"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assignOwnedRecordToBusiness,
  assignTripOwnedRecordsToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import {
  type CatchEntryInsert,
  createCatchEntries,
  deleteCatchEntry,
} from "@/lib/services/catch-entry-service";
import {
  buildTripMediaPath,
  createMediaAsset,
  getMediaType,
  TRIP_MEDIA_BUCKET,
} from "@/lib/services/media-service";
import { createPhotoMetadataStub } from "@/lib/services/photo-metadata-service";
import { getTripById } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

export type CatchEntryFormState = {
  error?: string;
  message?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableTextValue(value: FormDataEntryValue | null) {
  return typeof value === "string" && value.trim().length ? value.trim() : null;
}

function parsePositiveInteger(value: FormDataEntryValue | null, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} is required.`);
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive whole number.`);
  }

  return parsed;
}

function parsePositiveNumber(value: FormDataEntryValue | null, label: string) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }

  return parsed;
}

function parseKeepReleaseStatus(value: FormDataEntryValue | null) {
  const allowed = new Set(["kept", "released", "mixed", "unknown"]);
  const parsed = typeof value === "string" ? value : "unknown";

  return (allowed.has(parsed) ? parsed : "unknown") as
    | "kept"
    | "mixed"
    | "released"
    | "unknown";
}

function uploadedCatchPhotos(formData: FormData, rowId: string) {
  return formData
    .getAll(`catch_photos_${rowId}`)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

async function getAuthedContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving catch records.");
  }

  return { supabase, userId: user.id };
}

async function uploadCatchPhotos({
  businessId,
  files,
  supabase,
  tripId,
  userId,
}: {
  businessId: null | string;
  files: File[];
  supabase: Awaited<ReturnType<typeof createClient>>;
  tripId: string;
  userId: string;
}) {
  const mediaAssetIds: string[] = [];

  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      throw new Error("Documented catch photos must be image files.");
    }

    const mediaType = getMediaType(file.type);
    const storagePath = buildTripMediaPath(userId, tripId, file.name);
    const { error: uploadError } = await supabase.storage
      .from(TRIP_MEDIA_BUCKET)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const mediaAsset = await createMediaAsset(supabase, {
      content_type: file.type || null,
      media_type: mediaType,
      original_filename: file.name,
      size_bytes: file.size,
      storage_bucket: TRIP_MEDIA_BUCKET,
      storage_path: storagePath,
      trip_id: tripId,
      user_id: userId,
    });

    if (businessId) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId,
        recordId: mediaAsset.id,
        table: "media_assets",
        userId,
      });
    }

    await createPhotoMetadataStub(supabase, {
      extracted_metadata_status: "not_started",
      location_privacy_mode: "private_exact",
      media_asset_id: mediaAsset.id,
      trip_id: tripId,
      upload_timestamp: new Date().toISOString(),
      user_id: userId,
    });

    mediaAssetIds.push(mediaAsset.id);
  }

  return mediaAssetIds;
}

export async function createCatchEntriesAction(
  _previousState: CatchEntryFormState,
  formData: FormData,
): Promise<CatchEntryFormState> {
  try {
    const tripId = text(formData, "trip_id");

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    const { supabase, userId } = await getAuthedContext();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const trip = await getTripById(supabase, userId, tripId);

    if (!trip) {
      return { error: "Trip not found." };
    }

    const speciesValues = formData.getAll("species");
    const rowIds = formData
      .getAll("catch_row_id")
      .map((value) => (typeof value === "string" ? value : ""));
    const customSpeciesValues = formData.getAll("custom_species");
    const quantityValues = formData.getAll("quantity");
    const weightValues = formData.getAll("estimated_weight");
    const lengthValues = formData.getAll("estimated_length_inches");
    const keepReleaseValues = formData.getAll("keep_release_status");
    const baitValues = formData.getAll("bait_used");
    const lureValues = formData.getAll("lure_used");
    const techniqueValues = formData.getAll("gear_or_technique");
    const notesValues = formData.getAll("notes");

    const entries: CatchEntryInsert[] = [];

    for (const [index, speciesValue] of speciesValues.entries()) {
      const selectedSpecies =
        typeof speciesValue === "string" ? speciesValue.trim() : "";
      const customSpecies = nullableTextValue(customSpeciesValues[index]);
      const species =
        selectedSpecies === "Other" ? customSpecies : selectedSpecies;

      if (!species) {
        continue;
      }

      const photoIds = rowIds[index]
        ? await uploadCatchPhotos({
            businessId: businessContext?.business.id ?? null,
            files: uploadedCatchPhotos(formData, rowIds[index]),
            supabase,
            tripId,
            userId,
          })
        : [];

      entries.push({
        bait_used: nullableTextValue(baitValues[index]),
        estimated_weight: parsePositiveNumber(
          weightValues[index],
          "Estimated weight",
        ),
        estimated_length_inches: parsePositiveNumber(
          lengthValues[index],
          "Estimated length",
        ),
        gear_or_technique: nullableTextValue(techniqueValues[index]),
        gear_used: nullableTextValue(techniqueValues[index]),
        keep_release_status: parseKeepReleaseStatus(keepReleaseValues[index]),
        location_privacy_mode: "private_exact" as const,
        lure_used: nullableTextValue(lureValues[index]),
        method: nullableTextValue(techniqueValues[index]),
        notes: nullableTextValue(notesValues[index]),
        photo_ids: photoIds,
        quantity: parsePositiveInteger(quantityValues[index], "Count"),
        species,
        trip_id: tripId,
        user_id: userId,
      });
    }

    if (entries.length === 0) {
      return { error: "Add at least one catch entry." };
    }

    await createCatchEntries(supabase, entries);

    if (businessContext) {
      await assignTripOwnedRecordsToBusiness(supabase, {
        businessId: businessContext.business.id,
        table: "catch_entries",
        tripId,
        userId,
      });
    }

    revalidatePath(`/trips/${tripId}`);
    revalidatePath(`/trips/${tripId}/catch`);
    revalidatePath("/proof-library");

    return {
      message: `${entries.length} catch ${entries.length === 1 ? "entry" : "entries"} saved.`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save catch entries.",
    };
  }
}

export async function deleteCatchEntryAction(formData: FormData) {
  const entryId = text(formData, "entry_id");
  const tripId = text(formData, "trip_id");

  if (!entryId || !tripId) {
    return;
  }

  const { supabase, userId } = await getAuthedContext();
  await deleteCatchEntry(supabase, userId, entryId);

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/catch`);
  revalidatePath("/proof-library");
  redirect(`/trips/${tripId}/catch`);
}
