import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";

type Client = SupabaseClient<Database>;
type QueryChain = {
  delete: () => QueryChain;
  eq: (column: string, value: unknown) => QueryChain;
  in: (column: string, values: unknown[]) => QueryChain;
  insert: (values: unknown) => QueryChain;
  limit: (count: number) => QueryChain;
  maybeSingle: () => Promise<unknown>;
  order: (column: string, options?: unknown) => QueryChain;
  select: (columns?: string) => QueryChain;
  single: () => Promise<unknown>;
  update: (values: unknown) => QueryChain;
  upsert: (values: unknown, options?: unknown) => QueryChain;
};
type DynamicClient = {
  from: (table: string) => QueryChain;
  rpc: (fn: string, args?: unknown) => Promise<{
    data: PublicCaptainDirectoryRow[] | null;
    error: { message: string } | null;
  }>;
};

export type PublishedPostStatus = "published" | "unpublished";

export type PublishedPost = {
  id: string;
  user_id: string;
  generated_content_id: string;
  trip_id: string;
  media_asset_id: null | string;
  title: null | string;
  body: string;
  content_type: Database["public"]["Enums"]["content_type"];
  platform: Database["public"]["Enums"]["content_platform"];
  status: PublishedPostStatus;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type PublishedPostWithRelations = PublishedPost & {
  captain: {
    booking_url: null | string;
    business_name: null | string;
    captain_name: null | string;
    home_port: null | string;
    profile_photo_signed_url: null | string;
  };
  media: {
    original_filename: string;
    signedUrl: null | string;
  } | null;
  trip: {
    actual_species: null | string;
    launch_location: string;
    trip_date: string;
    trip_type: string;
  } | null;
};

type RawPost = PublishedPost & {
  media_assets: {
    original_filename: string;
    storage_bucket: string;
    storage_path: string;
  } | null;
  trips: {
    actual_species: null | string;
    launch_location: string;
    trip_date: string;
    trip_type: string;
  } | null;
};

type PublicCaptainDirectoryRow = {
  booking_url: null | string;
  business_name: null | string;
  captain_name: null | string;
  home_port: null | string;
  id: string;
  profile_photo_storage_bucket: null | string;
  profile_photo_storage_path: null | string;
};

function dynamicClient(supabase: Client) {
  return supabase as unknown as DynamicClient;
}

async function signedUrl(
  supabase: Client,
  bucket: null | string,
  path: null | string,
) {
  if (!bucket || !path) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 60);

  return error ? null : data.signedUrl;
}

async function getCaptainMap(supabase: Client, captainIds: string[]) {
  if (captainIds.length === 0) {
    return new Map<string, PublishedPostWithRelations["captain"]>();
  }

  const { data, error } = await dynamicClient(supabase).rpc(
    "get_public_captain_directory",
  );

  if (error) {
    throw new Error(error.message);
  }

  const wanted = new Set(captainIds);
  const entries = await Promise.all(
    (data ?? [])
      .filter((profile) => wanted.has(profile.id))
      .map(async (profile) => [
        profile.id,
        {
          booking_url: profile.booking_url,
          business_name: profile.business_name,
          captain_name: profile.captain_name,
          home_port: profile.home_port,
          profile_photo_signed_url: await signedUrl(
            supabase,
            profile.profile_photo_storage_bucket,
            profile.profile_photo_storage_path,
          ),
        },
      ]),
  );

  return new Map(entries as [string, PublishedPostWithRelations["captain"]][]);
}

async function hydratePosts(supabase: Client, posts: RawPost[]) {
  const captainMap = await getCaptainMap(
    supabase,
    [...new Set(posts.map((post) => post.user_id))],
  );

  return Promise.all(
    posts.map(async (post) => ({
      ...post,
      captain:
        captainMap.get(post.user_id) ?? {
          booking_url: null,
          business_name: null,
          captain_name: null,
          home_port: null,
          profile_photo_signed_url: null,
        },
      media: post.media_assets
        ? {
            original_filename: post.media_assets.original_filename,
            signedUrl: await signedUrl(
              supabase,
              post.media_assets.storage_bucket,
              post.media_assets.storage_path,
            ),
          }
        : null,
      trip: post.trips,
    })),
  );
}

function selectPublishedPosts(supabase: Client) {
  return dynamicClient(supabase).from("published_posts").select(`
    *,
    media_assets(original_filename, storage_bucket, storage_path),
    trips(trip_date, trip_type, launch_location, actual_species)
  `);
}

export async function getPublishedPostsForCaptain(
  supabase: Client,
  captainId: string,
) {
  const { data, error } = await selectPublishedPosts(supabase)
    .eq("user_id", captainId)
    .eq("status", "published")
    .order("published_at", { ascending: false }) as unknown as {
      data: RawPost[] | null;
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }

  return hydratePosts(supabase, data ?? []);
}

export async function getPublishedPostsForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await (dynamicClient(supabase)
    .from("published_posts")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId) as unknown as Promise<{
      data: PublishedPost[] | null;
      error: { message: string } | null;
    }>);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as PublishedPost[];
}

export async function getPublishedFeedForCaptains(
  supabase: Client,
  captainIds: string[],
) {
  if (captainIds.length === 0) {
    return [];
  }

  const { data, error } = await selectPublishedPosts(supabase)
    .in("user_id", captainIds)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(50) as unknown as {
      data: RawPost[] | null;
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }

  return hydratePosts(supabase, data ?? []);
}

export async function getPublicDiscoveryPosts(supabase: Client) {
  const { data, error } = await selectPublishedPosts(supabase)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(50) as unknown as {
      data: RawPost[] | null;
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }

  return hydratePosts(supabase, data ?? []);
}

export async function publishGeneratedContent({
  body,
  contentType,
  generatedContentId,
  mediaAssetId,
  platform,
  supabase,
  title,
  tripId,
  userId,
}: {
  body: string;
  contentType: Database["public"]["Enums"]["content_type"];
  generatedContentId: string;
  mediaAssetId: null | string;
  platform: Database["public"]["Enums"]["content_platform"];
  supabase: Client;
  title: null | string;
  tripId: string;
  userId: string;
}) {
  const { data, error } = await (dynamicClient(supabase)
    .from("published_posts")
    .upsert(
      {
        user_id: userId,
        generated_content_id: generatedContentId,
        trip_id: tripId,
        media_asset_id: mediaAssetId,
        title,
        body,
        content_type: contentType,
        platform,
        status: "published",
        published_at: new Date().toISOString(),
      },
      { onConflict: "generated_content_id" },
    )
    .select()
    .single() as Promise<{
      data: PublishedPost | null;
      error: { message: string } | null;
    }>);

  if (error) {
    throw new Error(error.message);
  }

  const businessContext = await getActiveBusinessContext(supabase, userId);

  if (businessContext && data?.id) {
    await assignOwnedRecordToBusiness(supabase, {
      businessId: businessContext.business.id,
      recordId: data.id,
      table: "published_posts",
      userId,
    });
  }

  return data as PublishedPost;
}

export async function unpublishPost(
  supabase: Client,
  userId: string,
  postId: string,
) {
  const { error } = await (dynamicClient(supabase)
    .from("published_posts")
    .update({ status: "unpublished" })
    .eq("id", postId)
    .eq("user_id", userId) as unknown as Promise<{
      error: { message: string } | null;
    }>);

  if (error) {
    throw new Error(error.message);
  }
}
