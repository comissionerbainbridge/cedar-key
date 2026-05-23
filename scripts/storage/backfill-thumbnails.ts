import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../supabase/database.types";
import {
  buildThumbnailPath,
  STORAGE_THUMBNAIL_CONTENT_TYPE,
} from "../../src/lib/storage/media-thumbnails";
import {
  createStorageThumbnail,
  shouldCreateStorageThumbnail,
} from "../../src/lib/storage/thumbnail-upload";

type AdminClient = SupabaseClient<Database>;
type StorageObject = {
  id: string | null;
  metadata?: {
    mimetype?: string;
    size?: number;
  } | null;
  name: string;
};

const buckets = ["trip-media", "vessel-photos", "profile-photos"];

function parseEnvFile(path: string) {
  try {
    const contents = readFileSync(path, "utf8");

    for (const rawLine of contents.split(/\r?\n/)) {
      const line = rawLine.trim();

      if (!line || line.startsWith("#")) {
        continue;
      }

      const equalsIndex = line.indexOf("=");

      if (equalsIndex === -1) {
        continue;
      }

      const key = line.slice(0, equalsIndex).trim();
      const value = line.slice(equalsIndex + 1).trim().replace(/^["']|["']$/g, "");

      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Local env files are optional in CI.
  }
}

function getAdminClient() {
  parseEnvFile(resolve(process.cwd(), ".env.local"));
  parseEnvFile(resolve(process.cwd(), ".env"));

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error("Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL.");
  }

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY.");
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function objectPath(directory: string, object: StorageObject) {
  return directory ? `${directory}/${object.name}` : object.name;
}

async function listObjects(
  supabase: AdminClient,
  bucket: string,
  directory = "",
) {
  const objects: StorageObject[] = [];
  const { data, error } = await supabase.storage.from(bucket).list(directory, {
    limit: 1000,
    sortBy: { column: "name", order: "asc" },
  });

  if (error) {
    throw new Error(`${bucket}/${directory}: ${error.message}`);
  }

  for (const item of (data ?? []) as StorageObject[]) {
    const path = objectPath(directory, item);

    if (item.id) {
      objects.push({ ...item, name: path });
    } else {
      objects.push(...(await listObjects(supabase, bucket, path)));
    }
  }

  return objects;
}

async function thumbnailExists(
  supabase: AdminClient,
  bucket: string,
  thumbnailPath: string,
) {
  const lastSlash = thumbnailPath.lastIndexOf("/");
  const directory = lastSlash === -1 ? "" : thumbnailPath.slice(0, lastSlash);
  const filename = lastSlash === -1 ? thumbnailPath : thumbnailPath.slice(lastSlash + 1);
  const { data, error } = await supabase.storage.from(bucket).list(directory, {
    limit: 10,
    search: filename,
  });

  if (error) {
    return false;
  }

  return Boolean(data?.some((item) => item.name === filename));
}

async function backfillBucket(supabase: AdminClient, bucket: string) {
  const objects = await listObjects(supabase, bucket);
  let created = 0;
  let skipped = 0;

  for (const object of objects) {
    const storagePath = object.name;
    const contentType = object.metadata?.mimetype ?? "";

    if (
      storagePath.endsWith(".thumb.webp") ||
      !shouldCreateStorageThumbnail(contentType)
    ) {
      skipped += 1;
      continue;
    }

    const thumbnailPath = buildThumbnailPath(storagePath);

    if (await thumbnailExists(supabase, bucket, thumbnailPath)) {
      skipped += 1;
      continue;
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .download(storagePath);

    if (error) {
      throw new Error(`${bucket}/${storagePath}: ${error.message}`);
    }

    const thumbnail = await createStorageThumbnail(await data.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(thumbnailPath, thumbnail, {
        cacheControl: "31536000",
        contentType: STORAGE_THUMBNAIL_CONTENT_TYPE,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`${bucket}/${thumbnailPath}: ${uploadError.message}`);
    }

    created += 1;
  }

  return { bucket, created, skipped };
}

async function main() {
  const supabase = getAdminClient();
  const results = [];

  for (const bucket of buckets) {
    results.push(await backfillBucket(supabase, bucket));
  }

  console.table(results);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
