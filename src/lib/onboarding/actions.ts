"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  buildProfilePhotoPath,
  isUsernameAvailable,
  PROFILE_PHOTOS_BUCKET,
  upsertProfile,
} from "@/lib/services/profile-service";
import {
  buildVesselPhotoPath,
  createVessel,
  updateOwnVessel,
  VESSEL_PHOTOS_BUCKET,
} from "@/lib/services/vessel-service";
import {
  assignVesselToBusiness,
  ensureSoloBusinessForUser,
} from "@/lib/services/business-service";
import { upsertBusinessContentProfile } from "@/lib/services/content-profile-service";

export type OnboardingState = {
  error?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
}

function textList(formData: FormData, key: string) {
  return Array.from(
    new Set(
      formData
        .getAll(key)
        .map((value) => (typeof value === "string" ? value.trim() : ""))
        .filter(Boolean),
    ),
  );
}

function nullableUrl(formData: FormData, key: string) {
  const value = text(formData, key);

  if (!value) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    return new URL(withProtocol).toString();
  } catch {
    throw new Error(`${key.replace("_", " ")} must be a valid URL.`);
  }
}

function nullablePositiveInteger(formData: FormData, key: string) {
  const value = text(formData, key);

  if (!value) {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${key.replace("_", " ")} must be a positive whole number.`);
  }

  return parsed;
}

function choiceWithOther(formData: FormData, selectKey: string, otherKey: string) {
  const selected = text(formData, selectKey);

  if (selected === "other") {
    return nullableText(formData, otherKey);
  }

  return selected || null;
}

function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

function isValidUsername(username: string) {
  return /^[a-z0-9][a-z0-9_-]{2,29}$/.test(username);
}

function uploadedImage(formData: FormData, key: string) {
  const value = formData.get(key);

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (!value.type.startsWith("image/")) {
    throw new Error("Profile photo must be an image.");
  }

  return value;
}

function uploadedVesselPhoto(formData: FormData) {
  const value = formData.get("vessel_photo");

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (!value.type.startsWith("image/")) {
    throw new Error("Boat photo must be an image.");
  }

  return value;
}

async function uploadProfilePhoto({
  formData,
  supabase,
  userId,
}: {
  formData: FormData;
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
}) {
  const photo = uploadedImage(formData, "profile_photo");

  if (!photo) {
    return {};
  }

  const storagePath = buildProfilePhotoPath(userId, photo.name);
  const { error } = await supabase.storage
    .from(PROFILE_PHOTOS_BUCKET)
    .upload(storagePath, photo, {
      contentType: photo.type,
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  return {
    profile_photo_original_filename: photo.name,
    profile_photo_storage_bucket: PROFILE_PHOTOS_BUCKET,
    profile_photo_storage_path: storagePath,
  };
}

export async function completeAnglerOnboarding(
  _previousState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { error: "You need to sign in before setting up your profile." };
    }

    const username = normalizeUsername(
      text(formData, "username") ||
        (typeof user.user_metadata?.username === "string"
          ? user.user_metadata.username
          : ""),
    );
    const displayName = text(formData, "angler_display_name");

    if (!username || !displayName) {
      return { error: "Add a username and display name." };
    }

    if (!isValidUsername(username)) {
      return {
        error:
          "Username must be 3-30 characters and use letters, numbers, underscores, or hyphens.",
      };
    }

    const available = await isUsernameAvailable(supabase, username, user.id);

    if (!available) {
      return { error: "That username is already taken." };
    }

    await upsertProfile(supabase, {
      id: user.id,
      angler_bio: nullableText(formData, "angler_bio"),
      angler_default_region_id: nullableText(formData, "angler_default_region_id"),
      angler_display_name: displayName,
      angler_favorite_species_ids: textList(formData, "angler_favorite_species_id"),
      angler_onboarding_completed_at: new Date().toISOString(),
      favorite_fish_tale: nullableText(formData, "favorite_fish_tale"),
      username,
      ...(await uploadProfilePhoto({ formData, supabase, userId: user.id })),
    });

    revalidatePath("/", "layout");
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Unable to save your Angler profile.",
    };
  }

  redirect("/dashboard");
}

export async function completeOnboarding(
  _previousState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { error: "You need to sign in before onboarding." };
    }

    const captainName = nullableText(formData, "captain_name");
    const businessName = nullableText(formData, "business_name");
    const homePort = text(formData, "home_port");
    const primaryRegionId = nullableText(formData, "primary_region_id");
    const vesselName = text(formData, "vessel_name");
    const vesselId = text(formData, "vessel_id");

    if (!captainName || !businessName || !homePort) {
      return {
        error: "Captain name, business name, and home port are required.",
      };
    }

    const phone = text(formData, "phone");

    if (!phone) {
      return { error: "Phone is required for a charter business profile." };
    }

    if (!vesselName) {
      return { error: "Add your first vessel name." };
    }

    const websiteUrl = nullableUrl(formData, "website_url");

    await upsertProfile(supabase, {
      id: user.id,
      captain_name: captainName,
      business_name: businessName,
      home_port: homePort,
      phone,
      website_url: websiteUrl,
      booking_url: nullableUrl(formData, "booking_url"),
      preferred_tone: choiceWithOther(
        formData,
        "preferred_tone_select",
        "preferred_tone_other",
      ),
      preferred_cta: choiceWithOther(
        formData,
        "preferred_cta_select",
        "preferred_cta_other",
      ),
      onboarding_completed_at: new Date().toISOString(),
    });

    const businessContext = await ensureSoloBusinessForUser(supabase, {
      businessName,
      captainName,
      phone,
      primaryRegionId,
      userId: user.id,
      websiteUrl,
    });

    if (businessContext) {
      await upsertBusinessContentProfile(supabase, {
        brand_personality: textList(formData, "brand_personality"),
        business_id: businessContext.business.id,
        content_boundaries: textList(formData, "content_boundaries"),
        content_goals: textList(formData, "content_goals"),
        default_call_to_action:
          nullableText(formData, "default_call_to_action") ||
          choiceWithOther(formData, "preferred_cta_select", "preferred_cta_other"),
        default_music_track: nullableText(formData, "default_music_track"),
        music_style: nullableText(formData, "music_style"),
        voiceover_tone: nullableText(formData, "voiceover_tone"),
      });
    }

    const vesselPayload = {
      name: vesselName,
      vessel_type: nullableText(formData, "vessel_type"),
      max_passengers: nullablePositiveInteger(formData, "max_passengers"),
      draft: nullableText(formData, "draft"),
      purpose: nullableText(formData, "purpose"),
      is_active: true,
    };

    const vessel = vesselId
      ? await updateOwnVessel(supabase, user.id, vesselId, vesselPayload)
      : await createVessel(supabase, {
          ...vesselPayload,
          user_id: user.id,
        });

    const vesselPhoto = uploadedVesselPhoto(formData);

    if (businessContext && vessel?.id) {
      await assignVesselToBusiness(supabase, {
        businessId: businessContext.business.id,
        userId: user.id,
        vesselId: vessel.id,
      });
    } else if (!vessel?.id) {
      throw new Error("Unable to connect your vessel to your business profile.");
    }

    if (vesselPhoto && vessel?.id) {
      const storagePath = buildVesselPhotoPath(
        user.id,
        vessel.id,
        vesselPhoto.name,
      );
      const { error: uploadError } = await supabase.storage
        .from(VESSEL_PHOTOS_BUCKET)
        .upload(storagePath, vesselPhoto, {
          contentType: vesselPhoto.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      await updateOwnVessel(supabase, user.id, vessel.id, {
        photo_original_filename: vesselPhoto.name,
        photo_storage_bucket: VESSEL_PHOTOS_BUCKET,
        photo_storage_path: storagePath,
      });
    }

    revalidatePath("/", "layout");
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save onboarding.",
    };
  }

  redirect("/dashboard");
}
