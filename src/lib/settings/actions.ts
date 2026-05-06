"use server";

import { revalidatePath } from "next/cache";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { upsertBusinessContentProfile } from "@/lib/services/content-profile-service";
import {
  buildProfilePhotoPath,
  PROFILE_PHOTOS_BUCKET,
  upsertProfile,
} from "@/lib/services/profile-service";
import {
  buildVesselPhotoPath,
  createVessel,
  getActiveVessels,
  updateOwnVessel,
  VESSEL_PHOTOS_BUCKET,
} from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";

export type SettingsFormState = {
  error?: string;
  message?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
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

function getPreferredTone(formData: FormData) {
  const selectedTone = text(formData, "preferred_tone_select");

  if (selectedTone === "other") {
    return nullableText(formData, "preferred_tone_other");
  }

  return selectedTone || nullableText(formData, "preferred_tone");
}

function getFeatureList(formData: FormData) {
  const existing = formData
    .getAll("existing_feature")
    .map((feature) => (typeof feature === "string" ? feature.trim() : ""))
    .filter(Boolean);
  const removals = new Set(
    formData
      .getAll("remove_feature")
      .map((feature) => (typeof feature === "string" ? feature.trim() : ""))
      .filter(Boolean),
  );
  const nextFeature = nullableText(formData, "new_feature");
  const keptFeatures = existing.filter((feature) => !removals.has(feature));

  return Array.from(
    new Set(nextFeature ? [...keptFeatures, nextFeature] : keptFeatures),
  );
}

function uploadedImage(formData: FormData, key: string) {
  const value = formData.get(key);

  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  if (!value.type.startsWith("image/")) {
    throw new Error("Photo upload must be an image.");
  }

  return value;
}

function uploadedProfilePhoto(formData: FormData) {
  const photo = uploadedImage(formData, "profile_photo");

  if (!photo) {
    return null;
  }

  return photo;
}

async function getAuthedContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving settings.");
  }

  return { supabase, user };
}

export async function updateBusinessProfileAction(
  _previousState: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  try {
    const captainName = nullableText(formData, "captain_name");
    const businessName = nullableText(formData, "business_name");

    if (!captainName && !businessName) {
      return { error: "Add either a captain name or business name." };
    }

    const { supabase, user } = await getAuthedContext();
    const businessContext = await getActiveBusinessContext(supabase, user.id);
    const profilePhoto = uploadedProfilePhoto(formData);
    const profilePhotoPath = profilePhoto
      ? buildProfilePhotoPath(user.id, profilePhoto.name)
      : null;
    const profilePhotoUpdate = profilePhoto
      ? {
          profile_photo_original_filename: profilePhoto.name,
          profile_photo_storage_bucket: PROFILE_PHOTOS_BUCKET,
          profile_photo_storage_path: profilePhotoPath,
        }
      : {};

    if (profilePhoto && profilePhotoPath) {
      const { error: uploadError } = await supabase.storage
        .from(PROFILE_PHOTOS_BUCKET)
        .upload(profilePhotoPath, profilePhoto, {
          contentType: profilePhoto.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }
    }

    await upsertProfile(supabase, {
      id: user.id,
      captain_name: captainName,
      business_name: businessName,
      home_port: nullableText(formData, "home_port"),
      phone: nullableText(formData, "phone"),
      website_url: nullableUrl(formData, "website_url"),
      booking_url: nullableUrl(formData, "booking_url"),
      preferred_tone: getPreferredTone(formData),
      preferred_cta: nullableText(formData, "preferred_cta"),
      credentials: nullableText(formData, "credentials"),
      profile_highlight: nullableText(formData, "profile_highlight"),
      ...profilePhotoUpdate,
      onboarding_completed_at:
        text(formData, "onboarding_completed_at") || new Date().toISOString(),
    });

    if (businessContext) {
      await upsertBusinessContentProfile(supabase, {
        brand_personality: textList(formData, "brand_personality"),
        business_id: businessContext.business.id,
        content_boundaries: textList(formData, "content_boundaries"),
        content_goals: textList(formData, "content_goals"),
        default_call_to_action: nullableText(formData, "default_call_to_action"),
        default_music_track: nullableText(formData, "default_music_track"),
        music_style: nullableText(formData, "music_style"),
        voiceover_tone: nullableText(formData, "voiceover_tone"),
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/settings");
    revalidatePath(`/captains/${user.id}`);

    return { message: "Business settings saved." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to save settings.",
    };
  }
}

export async function saveVesselAction(
  _previousState: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  try {
    const vesselName = text(formData, "vessel_name");

    if (!vesselName) {
      return { error: "Vessel name is required." };
    }

    const vesselId = text(formData, "vessel_id");
    const { supabase, user } = await getAuthedContext();
    const payload = {
      draft: nullableText(formData, "draft"),
      features: getFeatureList(formData),
      is_active: true,
      max_passengers: nullablePositiveInteger(formData, "max_passengers"),
      name: vesselName,
      purpose: nullableText(formData, "purpose"),
      vessel_type: nullableText(formData, "vessel_type"),
    };

    let savedVesselId = vesselId;

    if (savedVesselId) {
      await updateOwnVessel(supabase, user.id, savedVesselId, payload);
    } else {
      const vessel = await createVessel(supabase, {
        ...payload,
        user_id: user.id,
      });
      savedVesselId = vessel.id;
    }

    const photo = uploadedImage(formData, "vessel_photo");

    if (photo) {
      const storagePath = buildVesselPhotoPath(
        user.id,
        savedVesselId,
        photo.name,
      );
      const { error: uploadError } = await supabase.storage
        .from(VESSEL_PHOTOS_BUCKET)
        .upload(storagePath, photo, {
          contentType: photo.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      await updateOwnVessel(supabase, user.id, savedVesselId, {
        photo_original_filename: photo.name,
        photo_storage_bucket: VESSEL_PHOTOS_BUCKET,
        photo_storage_path: storagePath,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/settings");

    return { message: vesselId ? "Vessel updated." : "Vessel added." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save vessel.",
    };
  }
}

export async function removeVesselFeatureAction(formData: FormData) {
  const vesselId = text(formData, "vessel_id");
  const feature = text(formData, "feature");

  if (!vesselId || !feature) {
    return;
  }

  const { supabase, user } = await getAuthedContext();
  const vessels = await getActiveVessels(supabase, user.id);
  const vessel = vessels.find((item) => item.id === vesselId);

  if (!vessel) {
    throw new Error("Vessel not found.");
  }

  await updateOwnVessel(supabase, user.id, vesselId, {
    features: vessel.features.filter((item) => item !== feature),
  });

  revalidatePath("/settings");
}
