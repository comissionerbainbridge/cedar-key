"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createBookingBlockoff,
  createBookingDateWindow,
  createBookingRequest,
  createBookingWindow,
  createTripOffering,
  getAvailabilityCalendar,
  getBookingById,
  getPublicBookingBusiness,
  saveBusinessNoaaPreference,
  slotHasConflict,
  tideSnapshot,
  type BookingStatus,
  updateBooking,
  updateBookingBlockoff,
  updateBookingDateWindow,
  updateBookingWindow,
  updateBookingStatus,
  updateTripOffering,
} from "@/lib/services/booking-service";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import { createCustomer, getCustomers } from "@/lib/services/customer-service";
import { createTask } from "@/lib/services/task-service";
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

  if (!value && fallback) return fallback;

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${key.replaceAll("_", " ")} must be a positive number.`);
  }

  return parsed;
}

function nullableNumber(formData: FormData, key: string) {
  const value = text(formData, key);
  if (!value) return null;

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${key.replaceAll("_", " ")} must be zero or more.`);
  }

  return parsed;
}

function localDateTime(date: string, time: string) {
  return new Date(`${date}T${time}:00`);
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function requireId(formData: FormData, key: string) {
  const value = text(formData, key);
  if (!value) throw new Error(`${key.replaceAll("_", " ")} is required.`);
  return value;
}

function revalidateBookingSurfaces(businessSlug?: string | null) {
  revalidatePath("/calendar");
  if (businessSlug) revalidatePath(`/book/${businessSlug}`);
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

  return { businessContext, supabase, user };
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in with an Angler account before booking.");
  }

  return { supabase, user };
}

async function findOrCreateCustomer({
  businessId,
  captainUserId,
  customerEmail,
  customerName,
  customerNotes,
  customerPhone,
  supabase,
}: {
  businessId: string;
  captainUserId: string;
  customerEmail: string;
  customerName: string;
  customerNotes: string | null;
  customerPhone: string | null;
  supabase: Awaited<ReturnType<typeof createClient>>;
}) {
  const customers = await getCustomers(supabase, captainUserId);
  const existing = customers.find(
    (customer) => customer.email?.toLowerCase() === customerEmail.toLowerCase(),
  );

  if (existing) return existing;

  const customer = await createCustomer(supabase, {
    business_id: businessId,
    display_name: customerName,
    email: customerEmail,
    notes: customerNotes,
    phone: customerPhone,
    user_id: captainUserId,
  });

  await assignOwnedRecordToBusiness(supabase, {
    businessId,
    recordId: customer.id,
    table: "customers",
    userId: captainUserId,
  });

  return customer;
}

async function createLaunchPrepTasks({
  bookingId,
  businessId,
  customerId,
  scheduledStart,
  supabase,
  userId,
}: {
  bookingId: string;
  businessId: string;
  customerId: string | null;
  scheduledStart: string;
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
}) {
  const launch = new Date(scheduledStart);
  const offsets = [
    { label: "one week", minutes: 7 * 24 * 60 },
    { label: "one day", minutes: 24 * 60 },
    { label: "15 minutes", minutes: 15 },
  ];

  for (const offset of offsets) {
    const dueAt = new Date(launch.getTime() - offset.minutes * 60 * 1000);
    const task = await createTask(supabase, {
      business_id: businessId,
      customer_id: customerId,
      due_at: dueAt.toISOString(),
      notes: `Booking ${bookingId}. Check timing, customer details, weather, and launch plan.`,
      status: "open",
      task_type: "launch_prep",
      title: `Launch prep: ${offset.label} out`,
      trip_id: null,
      user_id: userId,
    });

    if (task?.id) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId,
        recordId: task.id,
        table: "tasks",
        userId,
      });
    }
  }
}

export async function createTripOfferingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const title = text(formData, "title");
    if (!title) return { error: "Trip offering title is required." };

    const { businessContext, supabase } = await requireBusiness();
    await createTripOffering(supabase, {
      active: true,
      base_price: nullableNumber(formData, "base_price"),
      business_id: businessContext.business.id,
      charter_type: nullableText(formData, "charter_type"),
      default_region_id: nullableText(formData, "default_region_id"),
      description: nullableText(formData, "description"),
      duration_minutes: positiveInteger(formData, "duration_minutes", 240),
      max_guests: positiveInteger(formData, "max_guests", 4),
      title,
    });

    revalidateBookingSurfaces(businessContext.business.slug);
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
    const endTime = nullableText(formData, "end_time");

    if (!offeringId || !startTime) return { error: "Choose an offering and start time." };

    const { businessContext, supabase } = await requireBusiness();
    await createBookingWindow(supabase, {
      active: true,
      business_id: businessContext.business.id,
      end_time: endTime,
      label: nullableText(formData, "label"),
      start_time: startTime,
      trip_offering_id: offeringId,
      weekday: positiveInteger(formData, "weekday", 1) - 1,
    });

    revalidateBookingSurfaces(businessContext.business.slug);
    return { message: "Availability window added." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to add availability.",
    };
  }
}

export async function createBookingDateWindowAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const offeringId = text(formData, "trip_offering_id");
    const date = text(formData, "date");
    const startTime = text(formData, "start_time");
    const endTime = text(formData, "end_time");

    if (!offeringId || !date || !startTime || !endTime) {
      return { error: "Choose an offering, date, start time, and end time." };
    }

    const startsAt = localDateTime(date, startTime);
    const endsAt = localDateTime(date, endTime);
    if (endsAt <= startsAt) {
      return { error: "Published availability must end after it starts." };
    }

    const { businessContext, supabase } = await requireBusiness();
    const conflict = await slotHasConflict({
      businessId: businessContext.business.id,
      end: endsAt,
      start: startsAt,
      supabase,
    });
    if (conflict) {
      return { error: "That window overlaps an existing booking or block-off." };
    }

    await createBookingDateWindow(supabase, {
      active: true,
      business_id: businessContext.business.id,
      ends_at: endsAt.toISOString(),
      label: nullableText(formData, "label"),
      starts_at: startsAt.toISOString(),
      trip_offering_id: offeringId,
    });

    revalidateBookingSurfaces(businessContext.business.slug);
    return { message: "One-time availability published." };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Unable to publish availability.",
    };
  }
}

export async function createBookingBlockoffAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const date = text(formData, "date");
    const fullDay = text(formData, "full_day") === "true";
    const startTime = fullDay ? "00:00" : text(formData, "start_time");
    const endTime = fullDay ? "23:59" : text(formData, "end_time");
    if (!date || !startTime || !endTime) {
      return { error: "Choose a date, start time, and end time." };
    }

    const startsAt = localDateTime(date, startTime);
    const endsAt = localDateTime(date, endTime);
    if (endsAt <= startsAt) return { error: "Block-off end must be after start." };

    const { businessContext, supabase } = await requireBusiness();
    await createBookingBlockoff(supabase, {
      active: true,
      business_id: businessContext.business.id,
      captain_profile_id: null,
      ends_at: endsAt.toISOString(),
      reason: nullableText(formData, "reason"),
      starts_at: startsAt.toISOString(),
      vessel_id: null,
    });

    revalidateBookingSurfaces(businessContext.business.slug);
    return { message: "Blocked window added." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to add block-off.",
    };
  }
}

export async function deactivateTripOfferingAction(formData: FormData) {
  const offeringId = requireId(formData, "trip_offering_id");
  const { businessContext, supabase } = await requireBusiness();

  await updateTripOffering(supabase, businessContext.business.id, offeringId, {
    active: false,
  });

  revalidateBookingSurfaces(businessContext.business.slug);
}

export async function deactivateBookingWindowAction(formData: FormData) {
  const windowId = requireId(formData, "booking_window_id");
  const { businessContext, supabase } = await requireBusiness();

  await updateBookingWindow(supabase, businessContext.business.id, windowId, {
    active: false,
  });

  revalidateBookingSurfaces(businessContext.business.slug);
}

export async function deactivateBookingDateWindowAction(formData: FormData) {
  const windowId = requireId(formData, "booking_date_window_id");
  const { businessContext, supabase } = await requireBusiness();

  await updateBookingDateWindow(supabase, businessContext.business.id, windowId, {
    active: false,
  });

  revalidateBookingSurfaces(businessContext.business.slug);
}

export async function deactivateBookingBlockoffAction(formData: FormData) {
  const blockoffId = requireId(formData, "booking_blockoff_id");
  const { businessContext, supabase } = await requireBusiness();

  await updateBookingBlockoff(supabase, businessContext.business.id, blockoffId, {
    active: false,
  });

  revalidateBookingSurfaces(businessContext.business.slug);
}

export async function saveNoaaStationPreferenceAction(formData: FormData) {
  const stationId = requireId(formData, "region_noaa_station_id");
  const { businessContext, supabase } = await requireBusiness();
  const calendar = await getAvailabilityCalendar({
    businessId: businessContext.business.id,
    month: text(formData, "month") || new Date().toISOString().slice(0, 7),
    primaryRegionId: businessContext.business.primary_region_id,
    stationId,
    supabase,
  });
  const station = calendar.stationOptions.find((option) => option.id === stationId);

  if (!station) throw new Error("Choose a valid NOAA station for this business.");

  await saveBusinessNoaaPreference({
    businessId: businessContext.business.id,
    station,
    supabase,
  });

  revalidateBookingSurfaces(businessContext.business.slug);
  redirect(`/calendar?month=${text(formData, "month") || new Date().toISOString().slice(0, 7)}`);
}

export async function requestBookingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  try {
    const { supabase, user } = await requireUser();
    const businessSlug = text(formData, "business_slug");
    const offeringId = text(formData, "trip_offering_id");
    const customerName = text(formData, "customer_name");
    const customerEmail = text(formData, "customer_email");
    const date = text(formData, "date");
    const startTime = text(formData, "start_time");
    const durationMinutes = positiveInteger(formData, "duration_minutes", 240);

    if (!businessSlug || !offeringId || !customerName || !customerEmail) {
      return { error: "Add your name, email, and trip choice." };
    }
    if (!date || !startTime) return { error: "Choose a date and start time." };

    const business = await getPublicBookingBusiness(supabase, businessSlug);
    if (!business) return { error: "Booking page not found." };

    const scheduledStart = localDateTime(date, startTime);
    const scheduledEnd = addMinutes(scheduledStart, durationMinutes);
    const requestMonth = `${scheduledStart.getFullYear()}-${String(
      scheduledStart.getMonth() + 1,
    ).padStart(2, "0")}`;
    const calendar = await getAvailabilityCalendar({
      businessId: business.id,
      month: requestMonth,
      primaryRegionId: business.primary_region_id,
      supabase,
    });
    const matchingSlot = calendar.days
      .flatMap((day) => day.slots)
      .find(
        (slot) =>
          slot.available &&
          slot.tripOfferingId === offeringId &&
          slot.start === scheduledStart.toISOString(),
      );
    if (!matchingSlot) {
      return {
        error:
          "That trip is not currently published by the captain. Choose an available slot.",
      };
    }
    const conflict = await slotHasConflict({
      businessId: business.id,
      end: scheduledEnd,
      start: scheduledStart,
      supabase,
    });
    if (conflict) {
      return { error: "That time is no longer available. Choose another slot." };
    }

    const customer = await findOrCreateCustomer({
      businessId: business.id,
      captainUserId: business.owner_user_id,
      customerEmail,
      customerName,
      customerNotes: nullableText(formData, "customer_notes"),
      customerPhone: nullableText(formData, "customer_phone"),
      supabase,
    });

    await createBookingRequest(supabase, {
      ...tideSnapshot(matchingSlot.tideContext),
      angler_user_id: user.id,
      assigned_captain_profile_id: null,
      assigned_vessel_id: null,
      business_id: business.id,
      captain_notes: null,
      customer_email: customerEmail,
      customer_id: customer.id,
      customer_name: customerName,
      customer_notes: nullableText(formData, "customer_notes"),
      customer_phone: nullableText(formData, "customer_phone"),
      party_size: positiveInteger(formData, "party_size", 1),
      scheduled_end: scheduledEnd.toISOString(),
      scheduled_start: scheduledStart.toISOString(),
      start_trip_available_at: new Date(
        scheduledStart.getTime() - 60 * 60 * 1000,
      ).toISOString(),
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

  const { businessContext, supabase, user } = await requireBusiness();
  const booking = await getBookingById(
    supabase,
    businessContext.business.id,
    bookingId,
  );

  if (!booking) throw new Error("Booking not found.");

  let customerId = booking.customer_id;
  if (!customerId && (status === "confirmed" || status === "completed")) {
    const customer = await findOrCreateCustomer({
      businessId: businessContext.business.id,
      captainUserId: user.id,
      customerEmail: booking.customer_email,
      customerName: booking.customer_name,
      customerNotes: booking.customer_notes,
      customerPhone: booking.customer_phone,
      supabase,
    });
    customerId = customer.id;
  }

  await updateBookingStatus(supabase, businessContext.business.id, bookingId, status, {
    customer_id: customerId,
  });

  if (status === "confirmed") {
    await createLaunchPrepTasks({
      bookingId,
      businessId: businessContext.business.id,
      customerId,
      scheduledStart: booking.scheduled_start,
      supabase,
      userId: user.id,
    });
  }

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  redirect("/calendar");
}

export async function startBookingTripAction(formData: FormData) {
  const bookingId = text(formData, "booking_id");
  if (!bookingId) throw new Error("Booking is required.");

  const { businessContext, supabase, user } = await requireBusiness();
  const booking = await getBookingById(
    supabase,
    businessContext.business.id,
    bookingId,
  );
  if (!booking) throw new Error("Booking not found.");
  if (booking.started_trip_id) redirect(`/trips/${booking.started_trip_id}/capture`);
  if (booking.status !== "confirmed") {
    throw new Error("Only confirmed bookings can start trips.");
  }

  const vessels = await getActiveVessels(supabase, user.id);
  const fallbackVessel = vessels[0];
  if (!fallbackVessel) throw new Error("Add a vessel before starting this trip.");

  const trip = await createTrip(supabase, {
    actual_species: null,
    booking_id: booking.id,
    business_id: businessContext.business.id,
    customer_id: booking.customer_id,
    departure_time: booking.scheduled_start.slice(11, 16),
    launch_location: businessContext.business.name,
    party_size: booking.party_size,
    region_id: businessContext.business.primary_region_id,
    return_time: booking.scheduled_end.slice(11, 16),
    target_species: null,
    trip_date: booking.scheduled_start.slice(0, 10),
    trip_type: booking.trip_offerings?.title ?? "Booked charter",
    user_id: user.id,
    vessel_id: booking.assigned_vessel_id ?? fallbackVessel.id,
    noaa_station_id: booking.noaa_station_id,
    noaa_station_name: booking.noaa_station_name,
    sunrise_time: booking.sunrise_time,
    sunset_time: booking.sunset_time,
    moon_phase: booking.moon_phase,
    moon_illumination_percent: booking.moon_illumination_percent,
    tide_summary_json: booking.tide_summary_json,
    operability_summary_json: booking.operability_summary_json,
  });

  await updateBooking(supabase, businessContext.business.id, booking.id, {
    started_trip_id: trip.id,
  });

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  redirect(`/trips/${trip.id}/capture`);
}
