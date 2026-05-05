"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import { createCustomer } from "@/lib/services/customer-service";
import { getProfile } from "@/lib/services/profile-service";
import { createTrip, updateTrip } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";

export type TripFormState = {
  error?: string;
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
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

function nullableTime(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
}

async function getUserId() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before saving trips.");
  }

  return { supabase, userId: user.id };
}

async function resolveCustomerId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  formData: FormData,
  businessId?: string,
) {
  const existingCustomerId = text(formData, "customer_id");
  const newCustomerName = text(formData, "new_customer_name");

  if (existingCustomerId && newCustomerName) {
    throw new Error("Choose an existing customer or add a new one, not both.");
  }

  if (existingCustomerId) {
    return existingCustomerId;
  }

  if (!newCustomerName) {
    return null;
  }

  const customer = await createCustomer(supabase, {
    user_id: userId,
    display_name: newCustomerName,
    email: nullableText(formData, "new_customer_email"),
    phone: nullableText(formData, "new_customer_phone"),
  });

  if (businessId) {
    await assignOwnedRecordToBusiness(supabase, {
      businessId,
      recordId: customer.id,
      table: "customers",
      userId,
    });
  }

  return customer.id;
}

function buildTripFields(customerId: string | null, formData: FormData) {
  const tripDate = text(formData, "trip_date");
  const vesselId = text(formData, "vessel_id");
  const launchLocation = text(formData, "launch_location");
  const tripType = text(formData, "trip_type");

  if (!tripDate) {
    throw new Error("Trip date is required.");
  }

  if (!vesselId) {
    throw new Error("Select a vessel.");
  }

  if (!launchLocation) {
    throw new Error("Launch location is required.");
  }

  if (!tripType) {
    throw new Error("Trip type is required.");
  }

  return {
    vessel_id: vesselId,
    customer_id: customerId,
    trip_date: tripDate,
    launch_location: launchLocation,
    trip_type: tripType,
    party_size: nullablePositiveInteger(formData, "party_size"),
    target_species: nullableText(formData, "target_species"),
    actual_species: nullableText(formData, "actual_species"),
    success_summary: nullableText(formData, "success_summary"),
    notable_moments: nullableText(formData, "notable_moments"),
    weather_notes: nullableText(formData, "weather_notes"),
    water_notes: nullableText(formData, "water_notes"),
    tide_notes: nullableText(formData, "tide_notes"),
    internal_notes: nullableText(formData, "internal_notes"),
    departure_time: nullableTime(formData, "departure_time"),
    return_time: nullableTime(formData, "return_time"),
  };
}

export async function createTripAction(
  _previousState: TripFormState,
  formData: FormData,
): Promise<TripFormState> {
  let redirectTo = "/trips";

  try {
    const { supabase, userId } = await getUserId();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const customerId = await resolveCustomerId(
      supabase,
      userId,
      formData,
      businessContext?.business.id,
    );
    const trip = await createTrip(supabase, {
      ...buildTripFields(customerId, formData),
      user_id: userId,
    });

    if (businessContext) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId: businessContext.business.id,
        recordId: trip.id,
        table: "trips",
        userId,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/trips");
    redirectTo = `/trips/${trip.id}`;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to create trip.",
    };
  }

  redirect(redirectTo);
}

export async function startLiveTripAction(
  _previousState: TripFormState,
  formData: FormData,
): Promise<TripFormState> {
  let redirectTo = "/trips";

  try {
    const { supabase, userId } = await getUserId();
    const vesselId = text(formData, "vessel_id");

    if (!vesselId) {
      return { error: "Select a vessel before starting the trip." };
    }

    const businessContext = await getActiveBusinessContext(supabase, userId);
    const customerId = await resolveCustomerId(
      supabase,
      userId,
      formData,
      businessContext?.business.id,
    );
    const profile = await getProfile(supabase, userId);
    const startedDate = text(formData, "started_date");
    const startedTime = text(formData, "started_time");
    const trip = await createTrip(supabase, {
      user_id: userId,
      vessel_id: vesselId,
      customer_id: customerId,
      trip_date: startedDate || new Date().toISOString().slice(0, 10),
      departure_time: startedTime || new Date().toISOString().slice(11, 16),
      launch_location: profile?.home_port || "On the water",
      trip_type: "Active trip",
      internal_notes: "Started from live boat capture mode.",
    });

    if (businessContext) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId: businessContext.business.id,
        recordId: trip.id,
        table: "trips",
        userId,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/trips");
    redirectTo = `/trips/${trip.id}/capture`;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to start trip.",
    };
  }

  redirect(redirectTo);
}

export async function endLiveTripAction(formData: FormData) {
  const tripId = text(formData, "trip_id");

  if (!tripId) {
    throw new Error("Missing trip id.");
  }

  const { supabase, userId } = await getUserId();
  const endedTime = text(formData, "ended_time") || new Date().toISOString().slice(11, 16);
  await updateTrip(supabase, userId, tripId, {
    return_time: endedTime,
  });

  revalidatePath("/dashboard");
  revalidatePath("/trips");
  revalidatePath(`/trips/${tripId}`);
  revalidatePath(`/trips/${tripId}/capture`);
  redirect(`/trips/${tripId}`);
}

export async function updateTripAction(
  _previousState: TripFormState,
  formData: FormData,
): Promise<TripFormState> {
  let redirectTo = "/trips";

  try {
    const tripId = text(formData, "trip_id");

    if (!tripId) {
      return { error: "Missing trip id." };
    }

    const { supabase, userId } = await getUserId();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const customerId = await resolveCustomerId(
      supabase,
      userId,
      formData,
      businessContext?.business.id,
    );
    await updateTrip(
      supabase,
      userId,
      tripId,
      buildTripFields(customerId, formData),
    );

    revalidatePath("/dashboard");
    revalidatePath("/trips");
    revalidatePath(`/trips/${tripId}`);
    redirectTo = `/trips/${tripId}`;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to update trip.",
    };
  }

  redirect(redirectTo);
}
