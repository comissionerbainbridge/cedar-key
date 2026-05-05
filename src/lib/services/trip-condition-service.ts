import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type TripConditions =
  Database["public"]["Tables"]["trip_conditions"]["Row"];
export type TripConditionsUpsert =
  Database["public"]["Tables"]["trip_conditions"]["Insert"];

export async function getTripConditionsForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("trip_conditions")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function upsertTripConditions(
  supabase: Client,
  conditions: TripConditionsUpsert,
) {
  const { data, error } = await supabase
    .from("trip_conditions")
    .upsert(conditions, { onConflict: "trip_id,user_id" })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
