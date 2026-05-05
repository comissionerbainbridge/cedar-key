"use server";

import { revalidatePath } from "next/cache";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import { createCustomer, updateCustomer } from "@/lib/services/customer-service";
import { createClient } from "@/lib/supabase/server";

export type CustomerFormState = {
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

async function getAuthedContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving customers.");
  }

  return { supabase, userId: user.id };
}

export async function createCustomerAction(
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  try {
    const displayName = text(formData, "display_name");

    if (!displayName) {
      return { error: "Customer name is required." };
    }

    const { supabase, userId } = await getAuthedContext();
    const businessContext = await getActiveBusinessContext(supabase, userId);

    const customer = await createCustomer(supabase, {
      display_name: displayName,
      email: nullableText(formData, "email"),
      notes: nullableText(formData, "notes"),
      phone: nullableText(formData, "phone"),
      user_id: userId,
    });

    if (businessContext) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId: businessContext.business.id,
        recordId: customer.id,
        table: "customers",
        userId,
      });
    }

    revalidatePath("/customers");
    revalidatePath("/dashboard");

    return { message: "Customer added." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to add customer.",
    };
  }
}

export async function updateCustomerAction(
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  try {
    const customerId = text(formData, "customer_id");
    const displayName = text(formData, "display_name");

    if (!customerId) {
      return { error: "Missing customer id." };
    }

    if (!displayName) {
      return { error: "Customer name is required." };
    }

    const { supabase, userId } = await getAuthedContext();

    await updateCustomer(supabase, userId, customerId, {
      display_name: displayName,
      email: nullableText(formData, "email"),
      phone: nullableText(formData, "phone"),
      notes: nullableText(formData, "notes"),
    });

    revalidatePath("/customers");
    revalidatePath(`/customers/${customerId}`);
    revalidatePath("/dashboard");

    return { message: "Customer updated." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to update customer.",
    };
  }
}
