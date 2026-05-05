"use server";

import { revalidatePath } from "next/cache";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import {
  buildTripMediaPath,
  createMediaAsset,
  deleteMediaAsset,
  getMediaType,
  setBestShotMediaAsset,
  setHeroMediaAsset,
  TRIP_MEDIA_BUCKET,
} from "@/lib/services/media-service";
import { createPhotoMetadataStub } from "@/lib/services/photo-metadata-service";
import { getTripById } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

export type MediaActionState = {
  error?: string;
  message?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before managing media.");
  }

  return { supabase, userId: user.id };
}

export async function uploadTripMediaAction(
  _previousState: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  try {
    const tripId = text(formData, "trip_id");
    const files = formData
      .getAll("media")
      .filter((value): value is File => value instanceof File && value.size > 0);

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    if (files.length === 0) {
      return { error: "Choose at least one image or video to upload." };
    }

    const { supabase, userId } = await requireUser();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const trip = await getTripById(supabase, userId, tripId);

    if (!trip) {
      return { error: "Trip not found." };
    }

    for (const file of files) {
      const mediaType = getMediaType(file.type);
      const storagePath = buildTripMediaPath(userId, tripId, file.name);
      const { error: uploadError } = await supabase.storage
        .from(TRIP_MEDIA_BUCKET)
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return { error: uploadError.message };
      }

      const mediaAsset = await createMediaAsset(supabase, {
        user_id: userId,
        trip_id: tripId,
        storage_bucket: TRIP_MEDIA_BUCKET,
        storage_path: storagePath,
        original_filename: file.name,
        media_type: mediaType,
        content_type: file.type || null,
        size_bytes: file.size,
      });

      if (businessContext) {
        await assignOwnedRecordToBusiness(supabase, {
          businessId: businessContext.business.id,
          recordId: mediaAsset.id,
          table: "media_assets",
          userId,
        });
      }

      if (mediaType === "image") {
        await createPhotoMetadataStub(supabase, {
          extracted_metadata_status: "not_started",
          location_privacy_mode: "private_exact",
          media_asset_id: mediaAsset.id,
          trip_id: tripId,
          upload_timestamp: new Date().toISOString(),
          user_id: userId,
        });
      }
    }

    revalidatePath(`/trips/${tripId}`);
    return {
      message:
        files.length === 1
          ? "Media uploaded."
          : `${files.length} media files uploaded.`,
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to upload media.",
    };
  }
}

export async function markHeroMediaAction(formData: FormData) {
  const tripId = text(formData, "trip_id");
  const mediaAssetId = text(formData, "media_asset_id");
  const { supabase, userId } = await requireUser();
  await setHeroMediaAsset(supabase, userId, tripId, mediaAssetId);
  revalidatePath(`/trips/${tripId}`);
}

export async function markBestShotMediaAction(formData: FormData) {
  const tripId = text(formData, "trip_id");
  const mediaAssetId = text(formData, "media_asset_id");
  const { supabase, userId } = await requireUser();
  await setBestShotMediaAsset(supabase, userId, tripId, mediaAssetId);
  revalidatePath(`/trips/${tripId}`);
}

export async function deleteMediaAction(formData: FormData) {
  const tripId = text(formData, "trip_id");
  const mediaAssetId = text(formData, "media_asset_id");
  const { supabase, userId } = await requireUser();
  await deleteMediaAsset(supabase, userId, mediaAssetId);
  revalidatePath(`/trips/${tripId}`);
}
