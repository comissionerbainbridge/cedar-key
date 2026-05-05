import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

export type CatchEntry =
  Database["public"]["Tables"]["catch_entries"]["Row"];
export type CatchEntryInsert =
  Database["public"]["Tables"]["catch_entries"]["Insert"];

type Client = SupabaseClient<Database>;

export async function getCatchEntriesForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("catch_entries")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createCatchEntries(
  supabase: Client,
  entries: CatchEntryInsert[],
) {
  if (entries.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("catch_entries")
    .insert(entries)
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function deleteCatchEntry(
  supabase: Client,
  userId: string,
  entryId: string,
) {
  const { error } = await supabase
    .from("catch_entries")
    .delete()
    .eq("id", entryId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
}
