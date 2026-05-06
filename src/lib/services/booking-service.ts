import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type BookingStatus =
  | "requested"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "no_show";

export type TripOffering = Database["public"]["Tables"]["trip_offerings"]["Row"];
export type BookingWindow = Database["public"]["Tables"]["booking_windows"]["Row"] & {
  trip_offerings?: { duration_minutes: number; title: string } | null;
};
export type BookingDateWindow =
  Database["public"]["Tables"]["booking_date_windows"]["Row"] & {
    trip_offerings?: { duration_minutes: number; title: string } | null;
  };
export type BookingBlockoff =
  Database["public"]["Tables"]["booking_blockoffs"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"] & {
  trip_offerings?: { duration_minutes: number; title: string } | null;
};
export type PublicBookingBusiness = Pick<
  Database["public"]["Tables"]["businesses"]["Row"],
  | "description"
  | "email"
  | "id"
  | "name"
  | "owner_user_id"
  | "phone"
  | "primary_region_id"
  | "slug"
  | "website_url"
>;
export type RegionNoaaStation =
  Database["public"]["Tables"]["region_noaa_stations"]["Row"];
export type BusinessNoaaPreference =
  Database["public"]["Tables"]["business_noaa_preferences"]["Row"];
export type BookingReminder = Database["public"]["Tables"]["tasks"]["Row"];
export type CalendarCrewMember = Pick<
  Database["public"]["Tables"]["business_members"]["Row"],
  "id" | "invited_email" | "invited_name" | "role" | "status" | "user_id"
>;

export type TideWatcherDay = {
  date: string;
  highTides: Array<{ heightFeet: number; time: string }>;
  lowTides: Array<{ heightFeet: number; time: string }>;
  moonIlluminationPercent: number;
  moonPhase: string;
  noaaStationId: string | null;
  noaaStationName: string | null;
  operabilitySummary: {
    daylightOnly: boolean;
    message: string;
    qualifyingWindows: Array<{ end: string; label: string; start: string }>;
  };
  sunrise: string;
  sunset: string;
};

export type AvailabilitySlot = {
  available: boolean;
  date: string;
  end: string;
  reason?: string;
  sourceId: string;
  sourceType: "date_window" | "recurring_window";
  start: string;
  tideContext: TideWatcherDay;
  tripOfferingId: string;
  tripOfferingTitle: string;
};

export type BookingCalendarDay = {
  blockoffs: BookingBlockoff[];
  bookings: Booking[];
  dateWindows: BookingDateWindow[];
  date: string;
  fullyBlocked: boolean;
  reminders: BookingReminder[];
  slots: AvailabilitySlot[];
  tideContext: TideWatcherDay;
};

const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["requested", "confirmed"];

function isBookingUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("trip_offerings") ||
    message.includes("booking_windows") ||
    message.includes("booking_date_windows") ||
    message.includes("booking_blockoffs") ||
    message.includes("bookings") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

function throwOrEmpty<T>(error: { message: string } | null, empty: T) {
  if (!error) {
    return null;
  }

  if (isBookingUnavailable(error)) {
    return empty;
  }

  throw new Error(error.message);
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function startOfUtcDay(value: Date | string) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function combineDateTime(date: string, time: string) {
  return new Date(`${date}T${time.slice(0, 5)}:00`);
}

function overlaps(start: Date, end: Date, otherStart: string, otherEnd: string) {
  const blockedStart = new Date(otherStart);
  const blockedEnd = new Date(otherEnd);
  return start < blockedEnd && end > blockedStart;
}

function moonPhaseForDay(dayOfMonth: number) {
  if (dayOfMonth <= 2) return "Full Moon";
  if (dayOfMonth <= 9) return "Waning Gibbous";
  if (dayOfMonth <= 15) return "Waning Crescent";
  if (dayOfMonth <= 17) return "New Moon";
  if (dayOfMonth <= 23) return "Waxing Crescent";
  if (dayOfMonth <= 29) return "Waxing Gibbous";
  return "Full Moon";
}

function tideHeight(seed: number, offset: number) {
  return Number((1.2 + Math.sin((seed + offset) / 3) * 1.1 + offset * 0.18).toFixed(1));
}

export function mockTideWatcherDay({
  date,
  station,
}: {
  date: string;
  station: RegionNoaaStation | null;
}): TideWatcherDay {
  const day = startOfUtcDay(date);
  const dayNumber = day.getUTCDate();
  const sunrise = new Date(day);
  sunrise.setUTCHours(10, 45 - (dayNumber % 8), 0, 0);
  const sunset = new Date(day);
  sunset.setUTCHours(0, 12 + (dayNumber % 12), 0, 0);
  sunset.setUTCDate(sunset.getUTCDate() + 1);

  const lowMorning = new Date(day);
  lowMorning.setUTCHours(12 + (dayNumber % 3), 15 + (dayNumber % 40), 0, 0);
  const lowEvening = new Date(day);
  lowEvening.setUTCHours(23, 5 + (dayNumber % 45), 0, 0);
  const highMorning = new Date(day);
  highMorning.setUTCHours(7 + (dayNumber % 4), 20 + (dayNumber % 30), 0, 0);
  const highAfternoon = new Date(day);
  highAfternoon.setUTCHours(18 + (dayNumber % 4), 10 + (dayNumber % 35), 0, 0);

  return {
    date,
    highTides: [
      { heightFeet: tideHeight(dayNumber, 2), time: highMorning.toISOString() },
      { heightFeet: tideHeight(dayNumber, 5), time: highAfternoon.toISOString() },
    ],
    lowTides: [
      { heightFeet: tideHeight(dayNumber, -1), time: lowMorning.toISOString() },
      { heightFeet: tideHeight(dayNumber, 1), time: lowEvening.toISOString() },
    ],
    moonIlluminationPercent: Math.round(
      Math.abs(Math.cos((dayNumber / 29.5) * Math.PI * 2)) * 100,
    ),
    moonPhase: moonPhaseForDay(dayNumber),
    noaaStationId: station?.station_id ?? null,
    noaaStationName: station?.station_name ?? null,
    operabilitySummary: {
      daylightOnly: true,
      message: "Planning context only. Tide-aware availability is not enforced yet.",
      qualifyingWindows: [
        {
          end: sunset.toISOString(),
          label: "Daylight planning window",
          start: sunrise.toISOString(),
        },
      ],
    },
    sunrise: sunrise.toISOString(),
    sunset: sunset.toISOString(),
  };
}

export function tideSnapshot(day: TideWatcherDay) {
  return {
    moon_illumination_percent: day.moonIlluminationPercent,
    moon_phase: day.moonPhase,
    noaa_station_id: day.noaaStationId,
    noaa_station_name: day.noaaStationName,
    operability_summary_json: day.operabilitySummary as Json,
    sunrise_time: day.sunrise,
    sunset_time: day.sunset,
    tide_summary_json: {
      highTides: day.highTides,
      lowTides: day.lowTides,
    } as Json,
  };
}

export async function getTripOfferings(supabase: Client, businessId: string) {
  const { data, error } = await supabase
    .from("trip_offerings")
    .select("*")
    .eq("business_id", businessId)
    .eq("active", true)
    .order("created_at", { ascending: true });

  const fallback = throwOrEmpty(error, [] as TripOffering[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getBookingWindows(supabase: Client, businessId: string) {
  const { data, error } = await supabase
    .from("booking_windows")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .eq("active", true)
    .order("weekday", { ascending: true })
    .order("start_time", { ascending: true });

  const fallback = throwOrEmpty(error, [] as BookingWindow[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getBookingDateWindows(
  supabase: Client,
  businessId: string,
  from?: string,
  to?: string,
) {
  let query = supabase
    .from("booking_date_windows")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .eq("active", true)
    .order("starts_at", { ascending: true });

  if (from) query = query.gte("ends_at", from);
  if (to) query = query.lte("starts_at", to);

  const { data, error } = await query;
  const fallback = throwOrEmpty(error, [] as BookingDateWindow[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getBookingBlockoffs(
  supabase: Client,
  businessId: string,
  from?: string,
  to?: string,
) {
  let query = supabase
    .from("booking_blockoffs")
    .select("*")
    .eq("business_id", businessId)
    .eq("active", true)
    .order("starts_at", { ascending: true });

  if (from) query = query.gte("ends_at", from);
  if (to) query = query.lte("starts_at", to);

  const { data, error } = await query;
  const fallback = throwOrEmpty(error, [] as BookingBlockoff[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getBookings(
  supabase: Client,
  businessId: string,
  from?: string,
  to?: string,
) {
  let query = supabase
    .from("bookings")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .order("scheduled_start", { ascending: true });

  if (from) query = query.gte("scheduled_end", from);
  if (to) query = query.lte("scheduled_start", to);
  if (!from) {
    query = query.gte(
      "scheduled_start",
      new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    );
  }

  const { data, error } = await query;
  const fallback = throwOrEmpty(error, [] as Booking[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getBookingById(
  supabase: Client,
  businessId: string,
  bookingId: string,
) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    if (isBookingUnavailable(error)) return null;
    throw new Error(error.message);
  }

  return data as Booking | null;
}

export async function getPublicBookingBusiness(supabase: Client, slug: string) {
  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, name, slug, description, phone, email, website_url, primary_region_id, owner_user_id",
    )
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as PublicBookingBusiness | null;
}

export async function getDefaultNoaaStation(
  supabase: Client,
  regionId: string | null,
) {
  if (!regionId) return null;

  let currentRegionId: string | null = regionId;

  for (let depth = 0; currentRegionId && depth < 5; depth += 1) {
    const { data, error } = await supabase
      .from("region_noaa_stations")
      .select("*")
      .eq("region_id", currentRegionId)
      .eq("active", true)
      .order("is_default", { ascending: false })
      .order("station_name", { ascending: true })
      .limit(1);

    if (error) throw new Error(error.message);
    if (data?.[0]) return data[0];

    const regionResult = (await supabase
      .from("regions")
      .select("parent_region_id")
      .eq("id", currentRegionId)
      .maybeSingle()) as {
      data: { parent_region_id: string | null } | null;
      error: { message: string } | null;
    };

    if (regionResult.error) throw new Error(regionResult.error.message);
    currentRegionId = regionResult.data?.parent_region_id ?? null;
  }

  return null;
}

export async function getNoaaStationOptions(
  supabase: Client,
  regionId: string | null,
) {
  if (!regionId) return [];

  let currentRegionId: string | null = regionId;
  const stations: RegionNoaaStation[] = [];
  const seen = new Set<string>();

  for (let depth = 0; currentRegionId && depth < 5; depth += 1) {
    const { data, error } = await supabase
      .from("region_noaa_stations")
      .select("*")
      .eq("region_id", currentRegionId)
      .eq("active", true)
      .order("is_default", { ascending: false })
      .order("station_name", { ascending: true });

    if (error) throw new Error(error.message);
    for (const station of data ?? []) {
      if (!seen.has(station.id)) {
        seen.add(station.id);
        stations.push(station);
      }
    }

    const regionResult = (await supabase
      .from("regions")
      .select("parent_region_id")
      .eq("id", currentRegionId)
      .maybeSingle()) as {
      data: { parent_region_id: string | null } | null;
      error: { message: string } | null;
    };

    if (regionResult.error) throw new Error(regionResult.error.message);
    currentRegionId = regionResult.data?.parent_region_id ?? null;
  }

  return stations;
}

export async function getBusinessNoaaPreference(
  supabase: Client,
  businessId: string,
) {
  const { data, error } = await supabase
    .from("business_noaa_preferences")
    .select("*")
    .eq("business_id", businessId)
    .eq("active", true)
    .maybeSingle();

  const fallback = throwOrEmpty(error, null as BusinessNoaaPreference | null);
  if (fallback !== null) return fallback;
  return data as BusinessNoaaPreference | null;
}

export async function saveBusinessNoaaPreference({
  businessId,
  station,
  supabase,
}: {
  businessId: string;
  station: RegionNoaaStation;
  supabase: Client;
}) {
  const { data, error } = await supabase
    .from("business_noaa_preferences")
    .upsert(
      {
        active: true,
        business_id: businessId,
        region_noaa_station_id: station.id,
        station_id: station.station_id,
        station_name: station.station_name,
      },
      { onConflict: "business_id" },
    )
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getCalendarReminders(
  supabase: Client,
  businessId: string,
  from: string,
  to: string,
) {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("business_id", businessId)
    .in("status", ["open", "snoozed"])
    .gte("due_at", from)
    .lt("due_at", to)
    .order("due_at", { ascending: true });

  const fallback = throwOrEmpty(error, [] as BookingReminder[]);
  if (fallback) return fallback;
  return data ?? [];
}

export async function getCalendarCrewMembers(
  supabase: Client,
  businessId: string,
) {
  const { data, error } = await supabase
    .from("business_members")
    .select("id, invited_email, invited_name, role, status, user_id")
    .eq("business_id", businessId)
    .eq("role", "first_mate")
    .in("status", ["active", "invited"])
    .order("created_at", { ascending: true });

  const fallback = throwOrEmpty(error, [] as CalendarCrewMember[]);
  if (fallback) return fallback;
  return data ?? [];
}

export function buildCalendarDays({
  blockoffs,
  bookings,
  dateWindows,
  month,
  offerings,
  reminders,
  station,
  windows,
}: {
  blockoffs: BookingBlockoff[];
  bookings: Booking[];
  dateWindows: BookingDateWindow[];
  month: string;
  offerings: TripOffering[];
  reminders: BookingReminder[];
  station: RegionNoaaStation | null;
  windows: BookingWindow[];
}): BookingCalendarDay[] {
  const [year, monthIndex] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, monthIndex - 1, 1));
  const nextMonth = new Date(Date.UTC(year, monthIndex, 1));
  const days: BookingCalendarDay[] = [];
  const offeringMap = new Map(offerings.map((offering) => [offering.id, offering]));

  for (let day = firstDay; day < nextMonth; day = addDays(day, 1)) {
    const date = dateKey(day);
    const weekday = day.getUTCDay();
    const dayStart = combineDateTime(date, "00:00");
    const dayEnd = combineDateTime(date, "23:59");
    const dayBookings = bookings.filter((booking) =>
      overlaps(dayStart, dayEnd, booking.scheduled_start, booking.scheduled_end),
    );
    const dayReminders = reminders.filter((reminder) => {
      if (!reminder.due_at) return false;
      const dueAt = new Date(reminder.due_at);
      return dueAt >= dayStart && dueAt <= dayEnd;
    });
    const dayBlockoffs = blockoffs.filter((blockoff) =>
      overlaps(dayStart, dayEnd, blockoff.starts_at, blockoff.ends_at),
    );
    const fullyBlocked = dayBlockoffs.some((blockoff) => {
      return new Date(blockoff.starts_at) <= dayStart && new Date(blockoff.ends_at) >= dayEnd;
    });
    const dayDateWindows = dateWindows.filter((window) =>
      overlaps(dayStart, dayEnd, window.starts_at, window.ends_at),
    );
    const tideContext = mockTideWatcherDay({ date, station });
    const dayWindows = windows.filter((window) => window.weekday === weekday && window.active);
    const recurringSlots = dayWindows.flatMap((window) => {
      const offering = offeringMap.get(window.trip_offering_id);
      if (!offering || !offering.active) return [];

      const start = combineDateTime(date, window.start_time);
      const end = new Date(start.getTime() + offering.duration_minutes * 60 * 1000);
      const conflictBooking = bookings.find(
        (booking) =>
          ACTIVE_BOOKING_STATUSES.includes(booking.status as BookingStatus) &&
          overlaps(start, end, booking.scheduled_start, booking.scheduled_end),
      );
      const conflictBlockoff = blockoffs.find((blockoff) =>
        overlaps(start, end, blockoff.starts_at, blockoff.ends_at),
      );

      return [
        {
          available: !conflictBooking && !conflictBlockoff,
          date,
          end: end.toISOString(),
          reason: conflictBooking
            ? "Booked"
            : conflictBlockoff
              ? conflictBlockoff.reason || "Blocked"
              : undefined,
          sourceId: window.id,
          sourceType: "recurring_window" as const,
          start: start.toISOString(),
          tideContext,
          tripOfferingId: offering.id,
          tripOfferingTitle: offering.title,
        },
      ];
    });
    const dateWindowSlots = dayDateWindows.flatMap((window) => {
      const offering = offeringMap.get(window.trip_offering_id);
      if (!offering || !offering.active || !window.active) return [];

      const start = new Date(window.starts_at);
      const end = new Date(window.ends_at);
      const conflictBooking = bookings.find(
        (booking) =>
          ACTIVE_BOOKING_STATUSES.includes(booking.status as BookingStatus) &&
          overlaps(start, end, booking.scheduled_start, booking.scheduled_end),
      );
      const conflictBlockoff = blockoffs.find((blockoff) =>
        overlaps(start, end, blockoff.starts_at, blockoff.ends_at),
      );

      return [
        {
          available: !conflictBooking && !conflictBlockoff,
          date,
          end: end.toISOString(),
          reason: conflictBooking
            ? "Booked"
            : conflictBlockoff
              ? conflictBlockoff.reason || "Blocked"
              : undefined,
          sourceId: window.id,
          sourceType: "date_window" as const,
          start: start.toISOString(),
          tideContext,
          tripOfferingId: offering.id,
          tripOfferingTitle: offering.title,
        },
      ];
    });
    const slots = fullyBlocked ? [] : [...recurringSlots, ...dateWindowSlots];

    days.push({
      blockoffs: dayBlockoffs,
      bookings: dayBookings,
      dateWindows: dayDateWindows,
      date,
      fullyBlocked,
      reminders: dayReminders,
      slots,
      tideContext,
    });
  }

  return days;
}

export async function getAvailabilityCalendar({
  businessId,
  month,
  primaryRegionId,
  stationId,
  supabase,
}: {
  businessId: string;
  month: string;
  primaryRegionId: string | null;
  stationId?: string | null;
  supabase: Client;
}) {
  const [year, monthIndex] = month.split("-").map(Number);
  const from = new Date(Date.UTC(year, monthIndex - 1, 1)).toISOString();
  const to = new Date(Date.UTC(year, monthIndex, 1)).toISOString();
  const [
    offerings,
    windows,
    dateWindows,
    bookings,
    blockoffs,
    stationOptions,
    preference,
    reminders,
    crewMembers,
  ] = await Promise.all([
    getTripOfferings(supabase, businessId),
    getBookingWindows(supabase, businessId),
    getBookingDateWindows(supabase, businessId, from, to),
    getBookings(supabase, businessId, from, to),
    getBookingBlockoffs(supabase, businessId, from, to),
    getNoaaStationOptions(supabase, primaryRegionId),
    getBusinessNoaaPreference(supabase, businessId),
    getCalendarReminders(supabase, businessId, from, to),
    getCalendarCrewMembers(supabase, businessId),
  ]);
  const selectedStation =
    stationOptions.find((station) => station.id === stationId) ??
    stationOptions.find((station) => station.id === preference?.region_noaa_station_id) ??
    stationOptions.find((station) => station.is_default) ??
    stationOptions[0] ??
    null;

  return {
    blockoffs,
    bookings,
    crewMembers,
    dateWindows,
    days: buildCalendarDays({
      blockoffs,
      bookings,
      dateWindows,
      month,
      offerings,
      reminders,
      station: selectedStation,
      windows,
    }),
    offerings,
    reminders,
    savedStationId: preference?.region_noaa_station_id ?? null,
    station: selectedStation,
    stationOptions,
    windows,
  };
}

export async function createTripOffering(
  supabase: Client,
  offering: Database["public"]["Tables"]["trip_offerings"]["Insert"],
) {
  const { data, error } = await supabase
    .from("trip_offerings")
    .insert(offering)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createBookingWindow(
  supabase: Client,
  window: Database["public"]["Tables"]["booking_windows"]["Insert"],
) {
  const { data, error } = await supabase
    .from("booking_windows")
    .insert(window)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createBookingDateWindow(
  supabase: Client,
  window: Database["public"]["Tables"]["booking_date_windows"]["Insert"],
) {
  const { data, error } = await supabase
    .from("booking_date_windows")
    .insert(window)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createBookingBlockoff(
  supabase: Client,
  blockoff: Database["public"]["Tables"]["booking_blockoffs"]["Insert"],
) {
  const { data, error } = await supabase
    .from("booking_blockoffs")
    .insert(blockoff)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function createBookingRequest(
  supabase: Client,
  booking: Database["public"]["Tables"]["bookings"]["Insert"],
) {
  const { data, error } = await supabase
    .from("bookings")
    .insert(booking)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateTripOffering(
  supabase: Client,
  businessId: string,
  offeringId: string,
  update: Database["public"]["Tables"]["trip_offerings"]["Update"],
) {
  const { data, error } = await supabase
    .from("trip_offerings")
    .update(update)
    .eq("business_id", businessId)
    .eq("id", offeringId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBookingWindow(
  supabase: Client,
  businessId: string,
  windowId: string,
  update: Database["public"]["Tables"]["booking_windows"]["Update"],
) {
  const { data, error } = await supabase
    .from("booking_windows")
    .update(update)
    .eq("business_id", businessId)
    .eq("id", windowId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBookingDateWindow(
  supabase: Client,
  businessId: string,
  windowId: string,
  update: Database["public"]["Tables"]["booking_date_windows"]["Update"],
) {
  const { data, error } = await supabase
    .from("booking_date_windows")
    .update(update)
    .eq("business_id", businessId)
    .eq("id", windowId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBookingBlockoff(
  supabase: Client,
  businessId: string,
  blockoffId: string,
  update: Database["public"]["Tables"]["booking_blockoffs"]["Update"],
) {
  const { data, error } = await supabase
    .from("booking_blockoffs")
    .update(update)
    .eq("business_id", businessId)
    .eq("id", blockoffId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBookingStatus(
  supabase: Client,
  businessId: string,
  bookingId: string,
  status: BookingStatus,
  extra: Database["public"]["Tables"]["bookings"]["Update"] = {},
) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ ...extra, status })
    .eq("business_id", businessId)
    .eq("id", bookingId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateBooking(
  supabase: Client,
  businessId: string,
  bookingId: string,
  update: Database["public"]["Tables"]["bookings"]["Update"],
) {
  const { data, error } = await supabase
    .from("bookings")
    .update(update)
    .eq("business_id", businessId)
    .eq("id", bookingId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function slotHasConflict({
  businessId,
  end,
  ignoreBookingId,
  start,
  supabase,
}: {
  businessId: string;
  end: Date;
  ignoreBookingId?: string;
  start: Date;
  supabase: Client;
}) {
  const [bookings, blockoffs] = await Promise.all([
    getBookings(supabase, businessId, start.toISOString(), end.toISOString()),
    getBookingBlockoffs(supabase, businessId, start.toISOString(), end.toISOString()),
  ]);

  const bookingConflict = bookings.some(
    (booking) =>
      booking.id !== ignoreBookingId &&
      ACTIVE_BOOKING_STATUSES.includes(booking.status as BookingStatus) &&
      overlaps(start, end, booking.scheduled_start, booking.scheduled_end),
  );
  const blockoffConflict = blockoffs.some((blockoff) =>
    overlaps(start, end, blockoff.starts_at, blockoff.ends_at),
  );

  return bookingConflict || blockoffConflict;
}
