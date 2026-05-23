import sharp from "sharp";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import {
  buildThumbnailPath,
  STORAGE_THUMBNAIL_CONTENT_TYPE,
  STORAGE_THUMBNAIL_QUALITY,
  STORAGE_THUMBNAIL_WIDTH,
} from "./media-thumbnails";

type Client = SupabaseClient<Database>;

const THUMBNAIL_MIME_TYPES = new Set([
  "image/avif",
  "image/heic",
  "image/heif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function shouldCreateStorageThumbnail(contentType: string | null) {
  return contentType ? THUMBNAIL_MIME_TYPES.has(contentType) : false;
}

export async function createStorageThumbnail(input: ArrayBuffer | Buffer) {
  return sharp(input)
    .rotate()
    .resize({
      fit: "inside",
      height: STORAGE_THUMBNAIL_WIDTH,
      width: STORAGE_THUMBNAIL_WIDTH,
      withoutEnlargement: true,
    })
    .webp({ quality: STORAGE_THUMBNAIL_QUALITY })
    .toBuffer();
}

export async function uploadStorageObjectWithThumbnail({
  bucket,
  contentType,
  file,
  storagePath,
  supabase,
  upsert = false,
}: {
  bucket: string;
  contentType: string;
  file: File;
  storagePath: string;
  supabase: Client;
  upsert?: boolean;
}) {
  const fileBuffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, {
      cacheControl: "604800",
      contentType,
      upsert,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  if (!shouldCreateStorageThumbnail(contentType)) {
    return;
  }

  const thumbnail = await createStorageThumbnail(fileBuffer);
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
