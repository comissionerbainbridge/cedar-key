import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import { getProfile, hasCompletedProfile } from "@/lib/services/profile-service";

type Client = SupabaseClient<Database>;

export async function isOnboardingComplete(supabase: Client, userId: string) {
  const profile = await getProfile(supabase, userId);

  return hasCompletedProfile(profile);
}
