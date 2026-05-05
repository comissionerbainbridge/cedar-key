type DynamicQuery = {
  eq: (column: string, value: unknown) => DynamicQuery;
  maybeSingle: () => Promise<{ data: unknown; error: { message: string } | null }>;
  select: (columns?: string) => DynamicQuery;
  single: () => Promise<{ data: unknown; error: { message: string } | null }>;
  upsert: (values: unknown, options?: unknown) => DynamicQuery;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type BusinessContentProfile = {
  id: string;
  business_id: string;
  brand_personality: string[];
  content_goals: string[];
  voiceover_tone: string | null;
  music_style: string | null;
  default_music_track: string | null;
  content_boundaries: string[];
  default_call_to_action: string | null;
};

export type BusinessContentProfileUpsert = {
  business_id: string;
  brand_personality: string[];
  content_goals: string[];
  voiceover_tone: string | null;
  music_style: string | null;
  default_music_track: string | null;
  content_boundaries: string[];
  default_call_to_action: string | null;
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function isContentProfileUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("business_content_profiles") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function getBusinessContentProfile(
  supabase: unknown,
  businessId: string,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("business_content_profiles")
    .select("*")
    .eq("business_id", businessId)
    .maybeSingle();

  if (error) {
    if (isContentProfileUnavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return (data as BusinessContentProfile | null) ?? null;
}

export async function upsertBusinessContentProfile(
  supabase: unknown,
  profile: BusinessContentProfileUpsert,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("business_content_profiles")
    .upsert(profile, { onConflict: "business_id" })
    .select("*")
    .single();

  if (error) {
    if (isContentProfileUnavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data as BusinessContentProfile;
}
