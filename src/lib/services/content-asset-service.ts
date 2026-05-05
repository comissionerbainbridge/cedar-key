type DynamicQuery = {
  insert: (values: unknown) => DynamicQuery;
  select: (columns?: string) => DynamicQuery;
  single: () => Promise<{ data: unknown; error: { message: string } | null }>;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type ContentAssetType =
  | "caption"
  | "short_script"
  | "reel_script"
  | "youtube_short"
  | "followup_message"
  | "email"
  | "sms";

export type ContentAssetPlatform =
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "email"
  | "sms"
  | "internal";

export type ContentAssetInsert = {
  business_id: string;
  source_trip_id: string | null;
  source_booking_id: string | null;
  source_customer_id: string | null;
  generated_content_id: string | null;
  content_type: ContentAssetType;
  platform_target: ContentAssetPlatform;
  generated_title: string | null;
  generated_body: string;
  selected_template: string | null;
  selected_music_style: string | null;
  selected_music_track_id: string | null;
  approval_status: "draft" | "approved" | "rejected" | "posted";
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function isContentAssetUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("content_assets") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function createContentAsset(
  supabase: unknown,
  asset: ContentAssetInsert,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("content_assets")
    .insert(asset)
    .select("*")
    .single();

  if (error) {
    if (isContentAssetUnavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data;
}
