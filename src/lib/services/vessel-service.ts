import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import { createPreviewSignedUrl } from "@/lib/storage/media-thumbnails";

export type Vessel = Database["public"]["Tables"]["vessels"]["Row"];
export type VesselInsert = Database["public"]["Tables"]["vessels"]["Insert"];
export type VesselUpdate = Database["public"]["Tables"]["vessels"]["Update"];

export type VesselWithPhotoUrl = Vessel & {
  photoSignedUrl: string | null;
};

export const VESSEL_PHOTOS_BUCKET = "vessel-photos";

type Client = SupabaseClient<Database>;

export async function getActiveVessels(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("vessels")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getActiveVesselsWithPhotoUrls(
  supabase: Client,
  userId: string,
) {
  const vessels = await getActiveVessels(supabase, userId);

  return Promise.all(
    vessels.map(async (vessel) => {
      if (!vessel.photo_storage_bucket || !vessel.photo_storage_path) {
        return {
          ...vessel,
          photoSignedUrl: null,
        } satisfies VesselWithPhotoUrl;
      }

      return {
        ...vessel,
        photoSignedUrl: await createPreviewSignedUrl(
          supabase,
          vessel.photo_storage_bucket,
          vessel.photo_storage_path,
        ),
      } satisfies VesselWithPhotoUrl;
    }),
  );
}

export async function getFirstActiveVessel(supabase: Client, userId: string) {
  const vessels = await getActiveVessels(supabase, userId);
  return vessels[0] ?? null;
}

export async function createVessel(supabase: Client, vessel: VesselInsert) {
  const { data, error } = await supabase
    .from("vessels")
    .insert(vessel)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateOwnVessel(
  supabase: Client,
  userId: string,
  vesselId: string,
  vessel: VesselUpdate,
) {
  const { data, error } = await supabase
    .from("vessels")
    .update(vessel)
    .eq("id", vesselId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function hasAtLeastOneActiveVessel(
  supabase: Client,
  userId: string,
) {
  const { count, error } = await supabase
    .from("vessels")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_active", true);

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(count && count > 0);
}

function sanitizeFilename(filename: string) {
  const cleaned = filename
    .replaceAll("\\", "-")
    .replaceAll("/", "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return cleaned || "vessel-photo";
}

export function buildVesselPhotoPath(
  userId: string,
  vesselId: string,
  filename: string,
) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${userId}/${vesselId}/${id}-${sanitizeFilename(filename)}`;
}
