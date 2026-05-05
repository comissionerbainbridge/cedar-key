import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;
type QueryChain = {
  delete: () => QueryChain;
  eq: (column: string, value: unknown) => QueryChain;
  maybeSingle: () => Promise<unknown>;
  order: (column: string, options?: unknown) => QueryChain;
  select: (columns?: string) => QueryChain;
  upsert: (values: unknown, options?: unknown) => QueryChain;
};
type DynamicClient = {
  from: (table: string) => QueryChain;
};

function dynamicClient(supabase: Client) {
  return supabase as unknown as DynamicClient;
}

export async function followCaptain(
  supabase: Client,
  followerUserId: string,
  captainUserId: string,
) {
  if (followerUserId === captainUserId) {
    return;
  }

  const { error } = await dynamicClient(supabase).from("captain_follows").upsert(
    {
      follower_user_id: followerUserId,
      captain_user_id: captainUserId,
    },
    { onConflict: "follower_user_id,captain_user_id" },
  ) as unknown as {
    error: { message: string } | null;
  };

  if (error) {
    throw new Error(error.message);
  }
}

export async function unfollowCaptain(
  supabase: Client,
  followerUserId: string,
  captainUserId: string,
) {
  const { error } = await dynamicClient(supabase)
    .from("captain_follows")
    .delete()
    .eq("follower_user_id", followerUserId)
    .eq("captain_user_id", captainUserId) as unknown as {
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }
}

export async function isFollowingCaptain(
  supabase: Client,
  followerUserId: string,
  captainUserId: string,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("captain_follows")
    .select("id")
    .eq("follower_user_id", followerUserId)
    .eq("captain_user_id", captainUserId)
    .maybeSingle() as unknown as {
      data: { id: string } | null;
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}

export async function getFollowedCaptainIds(
  supabase: Client,
  followerUserId: string,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("captain_follows")
    .select("captain_user_id")
    .eq("follower_user_id", followerUserId)
    .order("created_at", { ascending: false }) as unknown as {
      data: { captain_user_id: string }[] | null;
      error: { message: string } | null;
    };

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((follow: { captain_user_id: string }) => follow.captain_user_id);
}
