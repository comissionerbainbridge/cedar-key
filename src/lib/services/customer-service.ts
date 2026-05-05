import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type CustomerInsert = Database["public"]["Tables"]["customers"]["Insert"];
export type CustomerUpdate = Database["public"]["Tables"]["customers"]["Update"];

export type CustomerSummary = Customer & {
  lastTripDate: string | null;
  tripCount: number;
};

export type CustomerTrip = Database["public"]["Tables"]["trips"]["Row"] & {
  catch_entries: Array<{
    quantity: number;
    species: string;
  }>;
  vessels: { name: string } | null;
};

type Client = SupabaseClient<Database>;

export async function getCustomers(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("user_id", userId)
    .order("display_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createCustomer(
  supabase: Client,
  customer: CustomerInsert,
) {
  const { data, error } = await supabase
    .from("customers")
    .insert(customer)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateCustomer(
  supabase: Client,
  userId: string,
  customerId: string,
  customer: CustomerUpdate,
) {
  const { data, error } = await supabase
    .from("customers")
    .update(customer)
    .eq("id", customerId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCustomerById(
  supabase: Client,
  userId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getCustomerSummaries(
  supabase: Client,
  userId: string,
) {
  const customers = await getCustomers(supabase, userId);

  return Promise.all(
    customers.map(async (customer) => {
      const { data: trips, error } = await supabase
        .from("trips")
        .select("trip_date")
        .eq("user_id", userId)
        .eq("customer_id", customer.id)
        .order("trip_date", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return {
        ...customer,
        lastTripDate: trips[0]?.trip_date ?? null,
        tripCount: trips.length,
      } satisfies CustomerSummary;
    }),
  );
}

export async function getTripsForCustomer(
  supabase: Client,
  userId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("trips")
    .select(
      `
      *,
      vessels(name),
      catch_entries(species, quantity)
    `,
    )
    .eq("user_id", userId)
    .eq("customer_id", customerId)
    .order("trip_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data satisfies CustomerTrip[];
}

export async function getTasksForCustomer(
  supabase: Client,
  userId: string,
  customerId: string,
) {
  const { data, error } = await supabase
    .from("tasks")
    .select(
      `
      *,
      trips(id, trip_date, trip_type, launch_location)
    `,
    )
    .eq("user_id", userId)
    .eq("customer_id", customerId)
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
