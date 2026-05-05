"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  attachTripToBooking,
  createBookingRequest,
  createBookingWindow,
  createTripOffering,
  getBookingById,
  getPublicBookingBusiness,
  type BookingStatus,
  updateBookingStatus,
} from "@/lib/services/booking-service";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import { createCustomer } from "@/lib/services/customer-service";
import { createTrip } from "@/lib/services/trip-service";
import { getActiveVessels } from "@/lib/services/vessel-service";
import { createClient } from "@/lib/supabase/server";

export type BookingFormState = {
  error?: string;
  message?: string;
};

const validStatuses = new Set<BookingStatus>([
  "requested",
  "confirmed",
  "cancelled",
  "completed",
  "no_show",
]);

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
}

function positiveInteger(formData: FormData, key: string, fallback?: number) {
  const value = text(formData, key);

  if (!value && fallback) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${key.replaceAll("_", " ")} must be a positive number.`);
  }

  return parsed;
}

function nullableNumber(formData: FormData, key: string) {
  const value = text(formData, key);
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${key.replaceAll("_", " ")} must be zero or more.`);
  }

  return parsed;
}

async function requireBusiness() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before managing bookings.");
  }

  const businessContext = await getActiveBusinessContext(supabase, user.id);

  if (!businessContext) {
    throw new Error("Create your business profile before managing bookings.");
  }

  return { businessContext, supabase, userId: user.id };
}

export async function createTripOfferingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const title = text(formData, "title");
    if (!title) {
      return { error: "Trip offering title is required." };
    }

    const { businessContext, supabase } = await requireBusiness();
    await createTripOffering(supabase, {
      active: true,
      base_price: nullableNumber(formData, "base_price"),
      business_id: businessContext.business.id,
      charter_type: nullableText(formData, "charter_type"),
      default_region_id: null,
      description: nullableText(formData, "description"),
      duration_minutes: positiveInteger(formData, "duration_minutes", 240),
      max_guests: positiveInteger(formData, "max_guests", 4),
      title,
    });

    revalidatePath("/calendar");
    return { message: "Trip offering added." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to add trip offering.",
    };
  }
}

export async function createBookingWindowAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const offeringId = text(formData, "trip_offering_id");
    const startTime = text(formData, "start_time");

    if (!offeringId || !startTime) {
      return { error: "Choose an offering and start time." };
    }

    const { businessContext, supabase } = await requireBusiness();
    await createBookingWindow(supabase, {
      active: true,
      business_id: businessContext.business.id,
      start_time: startTime,
      trip_offering_id: offeringId,
      weekday: positiveInteger(formData, "weekday", 1) - 1,
    });

    revalidatePath("/calendar");
    return { message: "Availability window added." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to add availability.",
    };
  }
}

export async function requestBookingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const businessSlug = text(formData, "business_slug");
    const offeringId = text(formData, "trip_offering_id");
    const customerName = text(formData, "customer_name");
    const customerEmail = text(formData, "customer_email");
    const date = text(formData, "date");
    const startTime = text(formData, "start_time");

    if (!businessSlug || !offeringId || !customerName || !customerEmail) {
      return { error: "Add your name, email, and trip choice." };
    }

    if (!date || !startTime) {
      return { error: "Choose a date and start time." };
    }

    const supabase = await createClient();
    const business = await getPublicBookingBusiness(supabase, businessSlug);

    if (!business) {
      return { error: "Booking page not found." };
    }

    const durationMinutes = positiveInteger(formData, "duration_minutes", 240);
    const scheduledStart = new Date(`${date}T${startTime}:00`);
    const scheduledEnd = new Date(
      scheduledStart.getTime() + durationMinutes * 60 * 1000,
    );

    await createBookingRequest(supabase, {
      assigned_captain_profile_id: null,
      assigned_vessel_id: null,
      business_id: business.id,
      captain_notes: null,
      customer_email: customerEmail,
      customer_id: null,
      customer_name: customerName,
      customer_notes: nullableText(formData, "customer_notes"),
      customer_phone: nullableText(formData, "customer_phone"),
      party_size: positiveInteger(formData, "party_size", 1),
      scheduled_end: scheduledEnd.toISOString(),
      scheduled_start: scheduledStart.toISOString(),
      status: "requested",
      trip_offering_id: offeringId,
    });

    revalidatePath(`/book/${businessSlug}`);
    return { message: "Booking request sent. The captain can confirm it next." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to request booking.",
    };
  }
}

export async function updateBookingStatusAction(formData: FormData) {
  const bookingId = text(formData, "booking_id");
  const status = text(formData, "status") as BookingStatus;

  if (!bookingId || !validStatuses.has(status)) {
    throw new Error("Invalid booking update.");
  }

  const { businessContext, supabase, userId } = await requireBusiness();
  const booking = await getBookingById(
    supabase,
    businessContext.business.id,
    bookingId,
  );

  if (!booking) {
    throw new Error("Booking not found.");
  }

  let customerId = booking.customer_id;

  if (!customerId && (status === "confirmed" || status === "completed")) {
    const customer = await createCustomer(supabase, {
      display_name: booking.customer_name,
      email: booking.customer_email,
      notes: booking.customer_notes,
      phone: booking.customer_phone,
      user_id: userId,
    });
    customerId = customer.id;
    await assignOwnedRecordToBusiness(supabase, {
      businessId: businessContext.business.id,
      recordId: customer.id,
      table: "customers",
      userId,
    });
  }

  const updatedBooking = await updateBookingStatus(
    supabase,
    businessContext.business.id,
    bookingId,
    status,
    { customer_id: customerId },
  );

  if (status === "completed" && customerId) {
    const vessels = await getActiveVessels(supabase, userId);
    const fallbackVessel = vessels[0];

    if (fallbackVessel) {
      const trip = await createTrip(supabase, {
        customer_id: customerId,
        departure_time: updatedBooking.scheduled_start.slice(11, 16),
        launch_location: businessContext.business.name,
        party_size: updatedBooking.party_size,
        return_time: updatedBooking.scheduled_end.slice(11, 16),
        trip_date: updatedBooking.scheduled_start.slice(0, 10),
        trip_type: booking.trip_offerings?.title ?? "Booked charter",
        user_id: userId,
        vessel_id: fallbackVessel.id,
      });
      await attachTripToBooking(supabase, {
        bookingId,
        businessId: businessContext.business.id,
        tripId: trip.id,
      });
    }
  }

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  redirect("/calendar");
}
