"use server";

import { revalidatePath } from "next/cache";
import {
  GENERATION_SPECS,
  generateTripContent,
  type GenerationKind,
} from "@/lib/content/content-generation-service";
import {
  deleteGeneratedContent,
  getGeneratedContentById,
  updateGeneratedContent,
} from "@/lib/services/generated-content-service";
import { createPostTripTaskIfMissing } from "@/lib/services/task-service";
import { createClient } from "@/lib/supabase/server";

export type ContentActionState = {
  error?: string;
  message?: string;
};

const generationKinds = new Set<GenerationKind>([
  "facebook_post",
  "instagram_caption",
  "trip_recap",
  "followup_message",
]);

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getGenerationKind(formData: FormData) {
  const kind = text(formData, "kind") as GenerationKind;

  if (!generationKinds.has(kind)) {
    throw new Error("Choose a valid content type.");
  }

  return kind;
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before generating content.");
  }

  return { supabase, userId: user.id };
}

function tomorrowIso() {
  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + 1);
  dueAt.setHours(9, 0, 0, 0);
  return dueAt.toISOString();
}

export async function generateContentAction(
  _previousState: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  try {
    const tripId = text(formData, "trip_id");

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    const { supabase, userId } = await requireUser();
    await generateTripContent({
      kind: getGenerationKind(formData),
      supabase,
      tripId,
      userId,
    });
    await createPostTripTaskIfMissing({
      dueAt: tomorrowIso(),
      supabase,
      tripId,
      userId,
    });

    revalidatePath(`/trips/${tripId}`);
    revalidatePath("/dashboard");
    revalidatePath("/trips");
    revalidatePath("/reminders");
    return { message: "Draft generated." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to generate content.",
    };
  }
}

export async function generateAllContentAction(
  _previousState: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  try {
    const tripId = text(formData, "trip_id");

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    const { supabase, userId } = await requireUser();

    for (const kind of Object.keys(GENERATION_SPECS) as GenerationKind[]) {
      await generateTripContent({
        kind,
        supabase,
        tripId,
        userId,
      });
    }
    await createPostTripTaskIfMissing({
      dueAt: tomorrowIso(),
      supabase,
      tripId,
      userId,
    });

    revalidatePath(`/trips/${tripId}`);
    revalidatePath("/dashboard");
    revalidatePath("/trips");
    revalidatePath("/reminders");
    return { message: "All draft formats generated." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to generate drafts.",
    };
  }
}

export async function regenerateContentAction(formData: FormData) {
  const tripId = text(formData, "trip_id");
  const { supabase, userId } = await requireUser();
  await generateTripContent({
    kind: getGenerationKind(formData),
    supabase,
    tripId,
    userId,
  });
  await createPostTripTaskIfMissing({
    dueAt: tomorrowIso(),
    supabase,
    tripId,
    userId,
  });
  revalidatePath(`/trips/${tripId}`);
  revalidatePath("/dashboard");
  revalidatePath("/trips");
  revalidatePath("/reminders");
}

export async function saveGeneratedContentAction(formData: FormData) {
  const contentId = text(formData, "content_id");
  const tripId = text(formData, "trip_id");
  const body = text(formData, "body");
  const title = text(formData, "title");

  if (!contentId || !tripId) {
    throw new Error("Missing draft id.");
  }

  if (!body) {
    throw new Error("Draft body cannot be blank.");
  }

  const { supabase, userId } = await requireUser();
  await updateGeneratedContent(supabase, userId, contentId, {
    body,
    title: title || null,
    status: "edited",
  });
  revalidatePath(`/trips/${tripId}`);
}

export async function markGeneratedContentCopiedAction(formData: FormData) {
  const contentId = text(formData, "content_id");
  const tripId = text(formData, "trip_id");
  const { supabase, userId } = await requireUser();
  const content = await getGeneratedContentById(supabase, userId, contentId);

  if (!content) {
    throw new Error("Draft not found.");
  }

  await updateGeneratedContent(supabase, userId, contentId, {
    copied_at: new Date().toISOString(),
    status: "copied",
  });
  revalidatePath(`/trips/${tripId}`);
}

export async function deleteGeneratedContentAction(formData: FormData) {
  const contentId = text(formData, "content_id");
  const tripId = text(formData, "trip_id");

  if (!contentId || !tripId) {
    throw new Error("Missing draft id.");
  }

  const { supabase, userId } = await requireUser();
  await deleteGeneratedContent(supabase, userId, contentId);
  revalidatePath(`/trips/${tripId}`);
}
