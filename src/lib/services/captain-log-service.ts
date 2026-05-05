import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type CaptainLog =
  Database["public"]["Tables"]["captain_logs"]["Row"];
export type CaptainLogUpsert =
  Database["public"]["Tables"]["captain_logs"]["Insert"];

export async function getCaptainLogForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("captain_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function upsertCaptainLog(
  supabase: Client,
  captainLog: CaptainLogUpsert,
) {
  const { data, error } = await supabase
    .from("captain_logs")
    .upsert(captainLog, { onConflict: "trip_id,user_id" })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
