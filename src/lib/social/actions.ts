"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getGeneratedContentById } from "@/lib/services/generated-content-service";
import { getMediaAssetsForTrip } from "@/lib/services/media-service";
import {
  publishGeneratedContent,
  unpublishPost,
} from "@/lib/services/published-post-service";
import {
  followCaptain,
  unfollowCaptain,
} from "@/lib/services/follow-service";
import { createClient } from "@/lib/supabase/server";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in first.");
  }

  return { supabase, userId: user.id };
}

async function choosePostMedia(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  tripId: string,
) {
  const assets = await getMediaAssetsForTrip(supabase, userId, tripId);
  return (
    assets.find((asset) => asset.is_best_shot)?.id ||
    assets.find((asset) => asset.is_hero)?.id ||
    assets[0]?.id ||
    null
  );
}

export async function publishGeneratedContentAction(formData: FormData) {
  const contentId = text(formData, "content_id");
  const tripId = text(formData, "trip_id");

  if (!contentId || !tripId) {
    throw new Error("Missing draft id.");
  }

  const { supabase, userId } = await requireUser();
  const content = await getGeneratedContentById(supabase, userId, contentId);

  if (!content) {
    throw new Error("Draft not found.");
  }

  await publishGeneratedContent({
    body: content.body,
    contentType: content.content_type,
    generatedContentId: content.id,
    mediaAssetId: await choosePostMedia(supabase, userId, content.trip_id),
    platform: content.platform,
    supabase,
    title: content.title,
    tripId: content.trip_id,
    userId,
  });

  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/captains/${userId}`);
  revalidatePath("/feed");
}

export async function unpublishPostAction(formData: FormData) {
  const postId = text(formData, "post_id");
  const captainId = text(formData, "captain_id");
  const tripId = text(formData, "trip_id");

  if (!postId) {
    throw new Error("Missing post id.");
  }

  const { supabase, userId } = await requireUser();
  await unpublishPost(supabase, userId, postId);

  if (captainId) {
    revalidatePath(`/captains/${captainId}`);
  }

  if (tripId) {
    revalidatePath(`/trips/${tripId}`);
  }

  revalidatePath("/feed");
}

export async function followCaptainAction(formData: FormData) {
  const captainId = text(formData, "captain_id");

  if (!captainId) {
    throw new Error("Missing captain id.");
  }

  const { supabase, userId } = await requireUser();
  await followCaptain(supabase, userId, captainId);
  revalidatePath(`/captains/${captainId}`);
  revalidatePath("/feed");
}

export async function unfollowCaptainAction(formData: FormData) {
  const captainId = text(formData, "captain_id");

  if (!captainId) {
    throw new Error("Missing captain id.");
  }

  const { supabase, userId } = await requireUser();
  await unfollowCaptain(supabase, userId, captainId);
  revalidatePath(`/captains/${captainId}`);
  revalidatePath("/feed");
}

export async function requireSignInForFeedAction() {
  redirect("/sign-in");
}
