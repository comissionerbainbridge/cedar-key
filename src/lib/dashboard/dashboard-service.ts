import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

function startOfCurrentMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
}

function assertCount(
  result: {
    count: number | null;
    error: { message: string } | null;
  },
) {
  const { count, error } = result;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getDashboardStats(supabase: Client, userId: string) {
  const monthStart = startOfCurrentMonth();

  const tripsThisMonthQuery = supabase
    .from("trips")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("trip_date", monthStart);
  const generatedTripsQuery = supabase
    .from("trips")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("posting_status", "generated");
  const openTasksQuery = supabase
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("status", ["open", "snoozed"]);
  const customerCountQuery = supabase
    .from("customers")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  const catchEntryCountQuery = supabase
    .from("catch_entries")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  const results = await Promise.all([
    tripsThisMonthQuery,
    generatedTripsQuery,
    openTasksQuery,
    customerCountQuery,
    catchEntryCountQuery,
  ]);

  const [
    tripsThisMonth,
    generatedTrips,
    openTasks,
    customerCount,
    catchEntryCount,
  ] = results.map(assertCount);

  return {
    catchEntryCount,
    customerCount,
    generatedTrips,
    openTasks,
    tripsThisMonth,
  };
}
