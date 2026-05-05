type DynamicQuery = {
  eq: (column: string, value: unknown) => DynamicQuery;
  gte: (column: string, value: unknown) => DynamicQuery;
  insert: (values: unknown) => DynamicQuery;
  limit: (count: number) => DynamicQuery;
  maybeSingle: () => Promise<{ data: unknown; error: { message: string } | null }>;
  order: (column: string, options?: unknown) => DynamicQuery;
  select: (columns?: string) => DynamicQuery;
  single: () => Promise<{ data: unknown; error: { message: string } | null }>;
  update: (values: unknown) => DynamicQuery;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type BookingStatus =
  | "requested"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "no_show";

export type TripOffering = {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  base_price: number | null;
  max_guests: number | null;
  charter_type: string | null;
  default_region_id: string | null;
  active: boolean;
};

export type BookingWindow = {
  id: string;
  business_id: string;
  trip_offering_id: string;
  weekday: number;
  start_time: string;
  active: boolean;
  trip_offerings?: { title: string } | null;
};

export type Booking = {
  id: string;
  business_id: string;
  trip_offering_id: string;
  customer_id: string | null;
  assigned_captain_profile_id: string | null;
  assigned_vessel_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  scheduled_start: string;
  scheduled_end: string;
  party_size: number;
  status: BookingStatus;
  customer_notes: string | null;
  captain_notes: string | null;
  trip_offerings?: { title: string; duration_minutes: number } | null;
};

export type PublicBookingBusiness = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function isBookingUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("trip_offerings") ||
    message.includes("booking_windows") ||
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

export async function getTripOfferings(supabase: unknown, businessId: string) {
  const { data, error } = await (dynamicClient(supabase)
    .from("trip_offerings")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true }) as unknown as Promise<{
    data: TripOffering[] | null;
    error: { message: string } | null;
  }>);

  const fallback = throwOrEmpty(error, [] as TripOffering[]);
  if (fallback) {
    return fallback;
  }

  return data ?? [];
}

export async function getBookingWindows(supabase: unknown, businessId: string) {
  const { data, error } = await (dynamicClient(supabase)
    .from("booking_windows")
    .select("*, trip_offerings(title)")
    .eq("business_id", businessId)
    .order("weekday", { ascending: true })
    .order("start_time", { ascending: true }) as unknown as Promise<{
    data: BookingWindow[] | null;
    error: { message: string } | null;
  }>);

  const fallback = throwOrEmpty(error, [] as BookingWindow[]);
  if (fallback) {
    return fallback;
  }

  return data ?? [];
}

export async function getBookings(supabase: unknown, businessId: string) {
  const { data, error } = await (dynamicClient(supabase)
    .from("bookings")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .gte("scheduled_start", new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString())
    .order("scheduled_start", { ascending: true }) as unknown as Promise<{
    data: Booking[] | null;
    error: { message: string } | null;
  }>);

  const fallback = throwOrEmpty(error, [] as Booking[]);
  if (fallback) {
    return fallback;
  }

  return data ?? [];
}

export async function getBookingById(
  supabase: unknown,
  businessId: string,
  bookingId: string,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("bookings")
    .select("*, trip_offerings(title, duration_minutes)")
    .eq("business_id", businessId)
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    if (isBookingUnavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data as Booking | null;
}

export async function getPublicBookingBusiness(
  supabase: unknown,
  slug: string,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("businesses")
    .select("id, name, slug, description, phone, email, website_url")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as PublicBookingBusiness | null;
}

export async function createTripOffering(
  supabase: unknown,
  offering: Omit<TripOffering, "id" | "active"> & { active: boolean },
) {
  const { data, error } = await dynamicClient(supabase)
    .from("trip_offerings")
    .insert(offering)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as TripOffering;
}

export async function createBookingWindow(
  supabase: unknown,
  window: Omit<BookingWindow, "id" | "trip_offerings">,
) {
  const { data, error } = await dynamicClient(supabase)
    .from("booking_windows")
    .insert(window)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as BookingWindow;
}

export async function createBookingRequest(
  supabase: unknown,
  booking: Omit<Booking, "id" | "trip_offerings" | "status"> & {
    status: "requested";
  },
) {
  const { data, error } = await dynamicClient(supabase)
    .from("bookings")
    .insert(booking)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
}

export async function updateBookingStatus(
  supabase: unknown,
  businessId: string,
  bookingId: string,
  status: BookingStatus,
  extra: Record<string, unknown> = {},
) {
  const { data, error } = await dynamicClient(supabase)
    .from("bookings")
    .update({ ...extra, status })
    .eq("business_id", businessId)
    .eq("id", bookingId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
}

export async function attachTripToBooking(
  supabase: unknown,
  {
    bookingId,
    businessId,
    tripId,
  }: {
    bookingId: string;
    businessId: string;
    tripId: string;
  },
) {
  const { error } = await dynamicClient(supabase)
    .from("trips")
    .update({ booking_id: bookingId, business_id: businessId })
    .eq("id", tripId)
    .select("id")
    .single();

  if (error) {
    if (isBookingUnavailable(error)) {
      return;
    }

    throw new Error(error.message);
  }
}
