import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpsert = Database["public"]["Tables"]["profiles"]["Insert"];

type Client = SupabaseClient<Database>;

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

export function getProfileDisplayName(profile: Profile | null, user: User) {
  return (
    profile?.business_name ||
    profile?.captain_name ||
    user.email ||
    "Captain"
  );
}

export function hasCompletedProfile(profile: Profile | null) {
  return Boolean(profile?.onboarding_completed_at);
}
