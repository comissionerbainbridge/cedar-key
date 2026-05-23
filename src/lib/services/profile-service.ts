import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import { createPreviewSignedUrl } from "@/lib/storage/media-thumbnails";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpsert = Database["public"]["Tables"]["profiles"]["Insert"];

type Client = SupabaseClient<Database>;
type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];

export const PROFILE_PHOTOS_BUCKET = "profile-photos";

function sanitizeFilename(filename: string) {
  const cleaned = filename
    .replaceAll("\\", "-")
    .replaceAll("/", "-")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);

  return cleaned || "profile-photo";
}

export function buildProfilePhotoPath(userId: string, originalFilename: string) {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  return `${userId}/${id}-${sanitizeFilename(originalFilename)}`;
}

export async function getProfile(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getProfilePhotoSignedUrl(
  supabase: Client,
  profile: Pick<
    Profile,
    "profile_photo_storage_bucket" | "profile_photo_storage_path"
  > | null,
) {
  if (
    !profile?.profile_photo_storage_bucket ||
    !profile.profile_photo_storage_path
  ) {
    return null;
  }

  return createPreviewSignedUrl(
    supabase,
    profile.profile_photo_storage_bucket,
    profile.profile_photo_storage_path,
  );
}

export async function upsertProfile(supabase: Client, profile: ProfileUpsert) {
  const { data, error } = await supabase
    .from("profiles")
    .upsert(profile, { onConflict: "id" })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateProfile(
  supabase: Client,
  userId: string,
  profile: ProfileUpdate,
) {
  const { data, error } = await supabase
    .from("profiles")
    .update(profile)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function isUsernameAvailable(
  supabase: Client,
  username: string,
  userId?: string,
) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return !data || data.id === userId;
}

export function getProfileDisplayName(profile: Profile | null, user: User) {
  return (
    profile?.angler_display_name ||
    profile?.business_name ||
    profile?.captain_name ||
    user.email ||
    "Captain"
  );
}

export function hasCompletedProfile(profile: Profile | null) {
  return Boolean(
    profile?.angler_onboarding_completed_at || profile?.onboarding_completed_at,
  );
}
