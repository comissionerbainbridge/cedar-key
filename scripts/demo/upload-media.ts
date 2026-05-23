import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { demoWorld } from "../../demo/content/demo-world";
import type { DemoCatch, DemoTrip } from "../../demo/content/types";
import {
  buildThumbnailPath,
  STORAGE_THUMBNAIL_CONTENT_TYPE,
} from "../../src/lib/storage/media-thumbnails";
import { createStorageThumbnail } from "../../src/lib/storage/thumbnail-upload";
import {
  getDemoUsers,
  getSupabaseAdmin,
  removeDemoStorageForUser,
} from "./shared";

const assetRoot = resolve(process.cwd(), "demo/assets/generated");

function addDaysIso(date: string, days: number) {
  const value = new Date(`${date}T12:00:00-04:00`);
  value.setDate(value.getDate() + days);
  return value.toISOString();
}

function tripSuccessPrefix(trip: DemoTrip) {
  return `${trip.title}:`;
}

async function uploadPng({
  bucket,
  localPath,
  storagePath,
}: {
  bucket: string;
  localPath: string;
  storagePath: string;
}) {
  const supabase = getSupabaseAdmin();
  const file = await readFile(localPath);
  const { error } = await supabase.storage.from(bucket).upload(storagePath, file, {
    cacheControl: "604800",
    contentType: "image/png",
    upsert: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  const thumbnail = await createStorageThumbnail(file);
  const { error: thumbnailError } = await supabase.storage
    .from(bucket)
    .upload(buildThumbnailPath(storagePath), thumbnail, {
      cacheControl: "31536000",
      contentType: STORAGE_THUMBNAIL_CONTENT_TYPE,
      upsert: true,
    });

  if (thumbnailError) {
    throw new Error(thumbnailError.message);
  }
}

async function findTrip(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  trip: DemoTrip,
) {
  const { data, error } = await supabase
    .from("trips")
    .select("id")
    .eq("user_id", userId)
    .eq("trip_date", trip.tripDate)
    .ilike("success_summary", `${tripSuccessPrefix(trip)}%`)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

async function findCatchEntry(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  userId: string,
  tripId: string,
  catchEntry: DemoCatch,
) {
  const { data, error } = await supabase
    .from("catch_entries")
    .select("id")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .eq("species", catchEntry.species)
    .eq("quantity", catchEntry.quantity)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

async function uploadCaptainMedia(captain: (typeof demoWorld.captains)[number]) {
  const supabase = getSupabaseAdmin();
  const demoUsers = await getDemoUsers(supabase);
  const user = demoUsers.find((demoUser) => demoUser.email === captain.email);

  if (!user) {
    throw new Error(`Demo user not found for ${captain.email}. Run demo:seed first.`);
  }

  await removeDemoStorageForUser(supabase, user.id);
  await supabase.from("photo_metadata").delete().eq("user_id", user.id);
  await supabase.from("media_assets").delete().eq("user_id", user.id);

  const profileStoragePath = `${user.id}/demo-${captain.assetKey}-portrait.png`;

  await uploadPng({
    bucket: "profile-photos",
    localPath: resolve(
      assetRoot,
      "captains",
      captain.assetKey,
      "portrait.png",
    ),
    storagePath: profileStoragePath,
  });

  const { error: profileUpdateError } = await supabase
    .from("profiles")
    .update({
      profile_photo_storage_bucket: "profile-photos",
      profile_photo_storage_path: profileStoragePath,
      profile_photo_original_filename: `${captain.assetKey}-portrait.png`,
    })
    .eq("id", user.id);

  if (profileUpdateError) {
    throw new Error(profileUpdateError.message);
  }

  const { data: vessel, error: vesselError } = await supabase
    .from("vessels")
    .select("id")
    .eq("user_id", user.id)
    .eq("name", captain.vessel.name)
    .single();

  if (vesselError) {
    throw new Error(vesselError.message);
  }

  const vesselStoragePath = `${user.id}/${vessel.id}/demo-${captain.vessel.assetKey}.png`;

  await uploadPng({
    bucket: "vessel-photos",
    localPath: resolve(assetRoot, "vessels", `${captain.vessel.assetKey}.png`),
    storagePath: vesselStoragePath,
  });

  const { error: vesselUpdateError } = await supabase
    .from("vessels")
    .update({
      photo_storage_bucket: "vessel-photos",
      photo_storage_path: vesselStoragePath,
      photo_original_filename: `${captain.vessel.assetKey}.png`,
    })
    .eq("id", vessel.id)
    .eq("user_id", user.id);

  if (vesselUpdateError) {
    throw new Error(vesselUpdateError.message);
  }

  for (const trip of captain.trips) {
    const savedTrip = await findTrip(supabase, user.id, trip);
    const mediaByAssetKey = new Map<string, string>();

    for (const media of trip.media) {
      const storagePath = `${user.id}/${savedTrip.id}/demo-${media.assetKey}.png`;

      await uploadPng({
        bucket: "trip-media",
        localPath: resolve(assetRoot, "trips", trip.slug, `${media.assetKey}.png`),
        storagePath,
      });

      const { data: mediaAsset, error: mediaError } = await supabase
        .from("media_assets")
        .insert({
          user_id: user.id,
          trip_id: savedTrip.id,
          storage_bucket: "trip-media",
          storage_path: storagePath,
          original_filename: media.filename.replace(/\.[^.]+$/, ".png"),
          media_type: "image",
          content_type: "image/png",
          size_bytes: null,
          width: 1400,
          height: 900,
          is_hero: Boolean(media.isCrew),
          is_best_shot: Boolean(media.isBestCatch),
        })
        .select("id")
        .single();

      if (mediaError) {
        throw new Error(mediaError.message);
      }

      mediaByAssetKey.set(media.assetKey, mediaAsset.id);

      const { error: metadataError } = await supabase
        .from("photo_metadata")
        .insert({
          user_id: user.id,
          media_asset_id: mediaAsset.id,
          trip_id: savedTrip.id,
          original_timestamp: `${trip.tripDate}T${trip.departureTime}:00-04:00`,
          upload_timestamp: new Date().toISOString(),
          gps_precision: "unknown",
          device_make: "CatchLedger Demo",
          device_model: "Generated PNG",
          location_privacy_mode: "generalized_region",
          generalized_region: trip.generalizedRegion,
          extracted_metadata_status: "stripped_or_unavailable",
        });

      if (metadataError) {
        throw new Error(metadataError.message);
      }
    }

    const { data: generatedContents, error: generatedError } = await supabase
      .from("generated_content")
      .select("*")
      .eq("user_id", user.id)
      .eq("trip_id", savedTrip.id)
      .in("platform", ["facebook", "instagram"])
      .order("platform", { ascending: true });

    if (generatedError) {
      throw new Error(generatedError.message);
    }

    const bestMediaId =
      trip.media
        .map((media) => (media.isBestCatch ? mediaByAssetKey.get(media.assetKey) : null))
        .find((id): id is string => Boolean(id)) ??
      trip.media
        .map((media) => (media.isCrew ? mediaByAssetKey.get(media.assetKey) : null))
        .find((id): id is string => Boolean(id)) ??
      [...mediaByAssetKey.values()][0] ??
      null;

    for (const generatedContent of generatedContents ?? []) {
      const mediaAssetId =
        generatedContent.platform === "facebook"
          ? trip.media
              .map((media) => (media.isCrew ? mediaByAssetKey.get(media.assetKey) : null))
              .find((id): id is string => Boolean(id)) ?? bestMediaId
          : bestMediaId;

      const { error: publishError } = await supabase
        .from("published_posts" as never)
        .upsert(
          {
            user_id: user.id,
            generated_content_id: generatedContent.id,
            trip_id: savedTrip.id,
            media_asset_id: mediaAssetId,
            title: generatedContent.title,
            body: generatedContent.body,
            content_type: generatedContent.content_type,
            platform: generatedContent.platform,
            status: "published",
            published_at: addDaysIso(trip.tripDate, 1),
          } as never,
          { onConflict: "generated_content_id" },
        );

      if (publishError) {
        throw new Error(publishError.message);
      }
    }

    for (const catchEntry of trip.catchEntries) {
      const photoIds = (catchEntry.photoAssetKeys ?? [])
        .map((assetKey) => mediaByAssetKey.get(assetKey))
        .filter((id): id is string => Boolean(id));

      if (photoIds.length === 0) {
        continue;
      }

      const savedCatch = await findCatchEntry(
        supabase,
        user.id,
        savedTrip.id,
        catchEntry,
      );

      if (!savedCatch) {
        continue;
      }

      const { error: catchUpdateError } = await supabase
        .from("catch_entries")
        .update({ photo_ids: photoIds })
        .eq("id", savedCatch.id)
        .eq("user_id", user.id);

      if (catchUpdateError) {
        throw new Error(catchUpdateError.message);
      }
    }
  }

  return {
    captain: captain.profile.captainName,
    tripImages: captain.trips.reduce((sum, trip) => sum + trip.media.length, 0),
    vesselImage: captain.vessel.name,
  };
}

async function main() {
  const results = [];

  for (const captain of demoWorld.captains) {
    results.push(await uploadCaptainMedia(captain));
  }

  console.table(results);
  console.log("Uploaded demo media assets and linked trophy catch photos.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
