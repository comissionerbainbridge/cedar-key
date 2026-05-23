import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import {
  buildThumbnailPath,
  createPreviewSignedUrl,
} from "@/lib/storage/media-thumbnails";

export const TRIP_MEDIA_BUCKET = "trip-media";

export type MediaAsset = Database["public"]["Tables"]["media_assets"]["Row"];
export type MediaAssetInsert =
  Database["public"]["Tables"]["media_assets"]["Insert"];

export type MediaAssetWithUrl = MediaAsset & {
  signedUrl: string | null;
};

export type CustomerMediaAssetWithUrl = MediaAssetWithUrl & {
  trips: {
    launch_location: string;
    trip_date: string;
    trip_type: string;
  } | null;
};

type Client = SupabaseClient<Database>;

function sanitizeFilename(filename: string) {
  const cleaned = filename
    .replaceAll("\\", "-")
    .replaceAll("/", "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return cleaned || "upload";
}

export function getMediaType(mimeType: string) {
  if (mimeType.startsWith("image/")) {
    return "image" as const;
  }

  if (mimeType.startsWith("video/")) {
    return "video" as const;
  }

  throw new Error("Upload must be an image or video.");
}

export function buildTripMediaPath(
  userId: string,
  tripId: string,
  originalFilename: string,
) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${userId}/${tripId}/${id}-${sanitizeFilename(originalFilename)}`;
}

export async function getMediaAssetsForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .order("is_hero", { ascending: false })
    .order("is_best_shot", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getMediaAssetsWithSignedUrls(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const assets = await getMediaAssetsForTrip(supabase, userId, tripId);

  return Promise.all(
    assets.map(async (asset) => {
      return {
        ...asset,
        signedUrl: await createPreviewSignedUrl(
          supabase,
          asset.storage_bucket,
          asset.storage_path,
        ),
      };
    }),
  );
}

export async function getMediaAssetsForCustomer(
  supabase: Client,
  userId: string,
  customerId: string,
) {
  const { data: trips, error: tripsError } = await supabase
    .from("trips")
    .select("id")
    .eq("user_id", userId)
    .eq("customer_id", customerId);

  if (tripsError) {
    throw new Error(tripsError.message);
  }

  const tripIds = trips.map((trip) => trip.id);

  if (tripIds.length === 0) {
    return [];
  }

  const { data: assets, error } = await supabase
    .from("media_assets")
    .select(
      `
      *,
      trips(trip_date, trip_type, launch_location)
    `,
    )
    .eq("user_id", userId)
    .in("trip_id", tripIds)
    .order("is_hero", { ascending: false })
    .order("is_best_shot", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return Promise.all(
    assets.map(async (asset) => {
      return {
        ...asset,
        signedUrl: await createPreviewSignedUrl(
          supabase,
          asset.storage_bucket,
          asset.storage_path,
        ),
      } satisfies CustomerMediaAssetWithUrl;
    }),
  );
}

export async function createMediaAsset(
  supabase: Client,
  mediaAsset: MediaAssetInsert,
) {
  const { data, error } = await supabase
    .from("media_assets")
    .insert(mediaAsset)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getMediaAssetById(
  supabase: Client,
  userId: string,
  mediaAssetId: string,
) {
  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .eq("id", mediaAssetId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function setHeroMediaAsset(
  supabase: Client,
  userId: string,
  tripId: string,
  mediaAssetId: string,
) {
  const { error: clearError } = await supabase
    .from("media_assets")
    .update({ is_hero: false })
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .eq("is_hero", true);

  if (clearError) {
    throw new Error(clearError.message);
  }

  const { data, error } = await supabase
    .from("media_assets")
    .update({ is_hero: true })
    .eq("id", mediaAssetId)
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function setBestShotMediaAsset(
  supabase: Client,
  userId: string,
  tripId: string,
  mediaAssetId: string,
) {
  const { error: clearError } = await supabase
    .from("media_assets")
    .update({ is_best_shot: false })
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .eq("is_best_shot", true);

  if (clearError) {
    throw new Error(clearError.message);
  }

  const { data, error } = await supabase
    .from("media_assets")
    .update({ is_best_shot: true })
    .eq("id", mediaAssetId)
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function deleteMediaAsset(
  supabase: Client,
  userId: string,
  mediaAssetId: string,
) {
  const asset = await getMediaAssetById(supabase, userId, mediaAssetId);

  if (!asset) {
    throw new Error("Media asset not found.");
  }

  const { error: storageError } = await supabase.storage
    .from(asset.storage_bucket)
    .remove([asset.storage_path, buildThumbnailPath(asset.storage_path)]);

  if (storageError) {
    throw new Error(storageError.message);
  }

  const { error } = await supabase
    .from("media_assets")
    .delete()
    .eq("id", mediaAssetId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return asset;
}
