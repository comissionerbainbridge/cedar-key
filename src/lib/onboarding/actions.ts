"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { upsertProfile } from "@/lib/services/profile-service";
import { createVessel, updateOwnVessel } from "@/lib/services/vessel-service";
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
  return formData
    .getAll(key)
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);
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
    const vesselName = text(formData, "vessel_name");
    const vesselId = text(formData, "vessel_id");

    if (!captainName && !businessName) {
      return { error: "Add either a captain name or business name." };
    }

    if (!vesselName) {
      return { error: "Add your first vessel name." };
    }

    const phone = nullableText(formData, "phone");
    const websiteUrl = nullableUrl(formData, "website_url");

    await upsertProfile(supabase, {
      id: user.id,
      captain_name: captainName,
      business_name: businessName,
      home_port: nullableText(formData, "home_port"),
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

    if (businessContext && vessel?.id) {
      await assignVesselToBusiness(supabase, {
        businessId: businessContext.business.id,
        userId: user.id,
        vesselId: vessel.id,
      });
    } else if (!vessel?.id) {
      throw new Error("Unable to connect your vessel to your business profile.");
    }

    revalidatePath("/", "layout");
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save onboarding.",
    };
  }

  redirect("/dashboard");
}
