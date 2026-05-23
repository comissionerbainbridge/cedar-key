import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export const STORAGE_THUMBNAIL_WIDTH = 640;
export const STORAGE_THUMBNAIL_QUALITY = 72;
export const STORAGE_THUMBNAIL_CONTENT_TYPE = "image/webp";
export const STORAGE_THUMBNAIL_SUFFIX = ".thumb.webp";

const existingThumbnailCache = new Set<string>();

function splitStoragePath(storagePath: string) {
  const lastSlash = storagePath.lastIndexOf("/");

  if (lastSlash === -1) {
    return { directory: "", filename: storagePath };
  }

  return {
    directory: storagePath.slice(0, lastSlash),
    filename: storagePath.slice(lastSlash + 1),
  };
}

export function buildThumbnailPath(storagePath: string) {
  const { directory, filename } = splitStoragePath(storagePath);
  const stem = filename.replace(/\.[^/.]+$/, "");
  const thumbnailFilename = `${stem}${STORAGE_THUMBNAIL_SUFFIX}`;

  return directory ? `${directory}/${thumbnailFilename}` : thumbnailFilename;
}

async function storageObjectExists(
  supabase: Client,
  bucket: string,
  storagePath: string,
) {
  const cacheKey = `${bucket}:${storagePath}`;

  if (existingThumbnailCache.has(cacheKey)) {
    return true;
  }

  const { directory, filename } = splitStoragePath(storagePath);
  const { data, error } = await supabase.storage.from(bucket).list(directory, {
    limit: 10,
    search: filename,
  });

  if (error) {
    return false;
  }

  const exists = Boolean(data?.some((item) => item.name === filename));

  if (exists) {
    existingThumbnailCache.add(cacheKey);
  }

  return exists;
}

async function createSignedStorageUrl(
  supabase: Client,
  bucket: string,
  storagePath: string,
  expiresIn: number,
) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresIn);

  return error ? null : data.signedUrl;
}

export async function createPreviewSignedUrl(
  supabase: Client,
  bucket: string,
  storagePath: string,
  expiresIn = 60 * 60,
) {
  const thumbnailPath = buildThumbnailPath(storagePath);
  const preferredPath = (await storageObjectExists(
    supabase,
    bucket,
    thumbnailPath,
  ))
    ? thumbnailPath
    : storagePath;

  return createSignedStorageUrl(supabase, bucket, preferredPath, expiresIn);
}
