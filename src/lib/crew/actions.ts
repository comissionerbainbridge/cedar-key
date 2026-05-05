"use server";

import { revalidatePath } from "next/cache";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import {
  inviteCrewMember,
  updateCrewMemberStatus,
  type CrewMember,
} from "@/lib/services/crew-service";
import { createClient } from "@/lib/supabase/server";

export type CrewFormState = {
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

async function requireBusiness() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before managing crew.");
  }

  const businessContext = await getActiveBusinessContext(supabase, user.id);

  if (!businessContext) {
    throw new Error("Create your business profile before inviting crew.");
  }

  return { businessContext, supabase, userId: user.id };
}

export async function inviteCrewMemberAction(
  _previousState: CrewFormState,
  formData: FormData,
): Promise<CrewFormState> {
  try {
    const invitedName = text(formData, "invited_name");
    const invitedEmail = text(formData, "invited_email").toLowerCase();

    if (!invitedName || !invitedEmail) {
      return { error: "Add the first mate's name and email." };
    }

    const { businessContext, supabase, userId } = await requireBusiness();
    await inviteCrewMember(supabase, {
      business_id: businessContext.business.id,
      invited_by_user_id: userId,
      invited_email: invitedEmail,
      invited_name: invitedName,
      invited_phone: nullableText(formData, "invited_phone"),
    });

    revalidatePath("/crew");
    return { message: "First mate invitation created." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to invite first mate.",
    };
  }
}

export async function updateCrewMemberStatusAction(formData: FormData) {
  const memberId = text(formData, "member_id");
  const status = text(formData, "status") as CrewMember["status"];

  if (!memberId || !["active", "suspended", "removed"].includes(status)) {
    throw new Error("Invalid crew update.");
  }

  const { businessContext, supabase } = await requireBusiness();
  await updateCrewMemberStatus(
    supabase,
    businessContext.business.id,
    memberId,
    status,
  );

  revalidatePath("/crew");
}
