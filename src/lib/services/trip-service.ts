import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

export type Trip = Database["public"]["Tables"]["trips"]["Row"];
export type TripInsert = Database["public"]["Tables"]["trips"]["Insert"];
export type TripUpdate = Database["public"]["Tables"]["trips"]["Update"];

export type TripWithRelations = Trip & {
  customers: { display_name: string } | null;
  vessels: { name: string } | null;
};

export type TripFilters = {
  search?: string;
  vesselId?: string;
  postingStatus?: Database["public"]["Enums"]["posting_status"] | "all";
};

type Client = SupabaseClient<Database>;

export async function createTrip(supabase: Client, trip: TripInsert) {
  const { data, error } = await supabase
    .from("trips")
    .insert(trip)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateTrip(
  supabase: Client,
  userId: string,
  tripId: string,
  trip: TripUpdate,
) {
  const { data, error } = await supabase
    .from("trips")
    .update(trip)
    .eq("id", tripId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getTripById(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("trips")
    .select(
      `
      *,
      customers(display_name, email, phone),
      vessels(name, vessel_type)
    `,
    )
    .eq("id", tripId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getTrips(
  supabase: Client,
  userId: string,
  filters: TripFilters = {},
) {
  let query = supabase
    .from("trips")
    .select(
      `
      *,
      customers(display_name),
      vessels(name)
    `,
    )
    .eq("user_id", userId)
    .order("trip_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.vesselId) {
    query = query.eq("vessel_id", filters.vesselId);
  }

  if (filters.postingStatus && filters.postingStatus !== "all") {
    query = query.eq("posting_status", filters.postingStatus);
  }

  if (filters.search) {
    const search = filters.search.replaceAll("%", "").replaceAll(",", " ");
    query = query.or(
      `launch_location.ilike.%${search}%,trip_type.ilike.%${search}%,target_species.ilike.%${search}%,actual_species.ilike.%${search}%`,
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getRecentTrips(
  supabase: Client,
  userId: string,
  limit = 5,
) {
  const { data, error } = await supabase
    .from("trips")
    .select(
      `
      *,
      customers(display_name),
      vessels(name)
    `,
    )
    .eq("user_id", userId)
    .order("trip_date", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
