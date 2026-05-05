import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import { getProfile, hasCompletedProfile } from "@/lib/services/profile-service";
import { hasAtLeastOneActiveVessel } from "@/lib/services/vessel-service";

type Client = SupabaseClient<Database>;

export async function isOnboardingComplete(supabase: Client, userId: string) {
  const [profile, hasVessel] = await Promise.all([
    getProfile(supabase, userId),
    hasAtLeastOneActiveVessel(supabase, userId),
  ]);

  return hasCompletedProfile(profile) && hasVessel;
}
