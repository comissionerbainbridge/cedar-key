import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type TaskInsert = Database["public"]["Tables"]["tasks"]["Insert"];
export type TaskUpdate = Database["public"]["Tables"]["tasks"]["Update"];
export type TaskType = Database["public"]["Enums"]["task_type"];

export type TaskWithRelations = Task & {
  customers: { display_name: string } | null;
  trips: {
    id: string;
    launch_location: string;
    trip_date: string;
    trip_type: string;
  } | null;
};

type Client = SupabaseClient<Database>;

export async function getOpenTasks(
  supabase: Client,
  userId: string,
  limit?: number,
) {
  let query = supabase
    .from("tasks")
    .select(
      `
      *,
      customers(display_name),
      trips(id, trip_date, trip_type, launch_location)
    `,
    )
    .eq("user_id", userId)
    .in("status", ["open", "snoozed"])
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createTask(supabase: Client, task: TaskInsert) {
  const { data, error } = await supabase
    .from("tasks")
    .insert(task)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateTask(
  supabase: Client,
  userId: string,
  taskId: string,
  task: TaskUpdate,
) {
  const { data, error } = await supabase
    .from("tasks")
    .update(task)
    .eq("id", taskId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function completeTask(
  supabase: Client,
  userId: string,
  taskId: string,
) {
  return updateTask(supabase, userId, taskId, {
    completed_at: new Date().toISOString(),
    status: "completed",
  });
}

export async function snoozeTask(
  supabase: Client,
  userId: string,
  taskId: string,
  snoozedUntil: string,
) {
  return updateTask(supabase, userId, taskId, {
    snoozed_until: snoozedUntil,
    status: "snoozed",
  });
}

export async function createPostTripTaskIfMissing({
  dueAt,
  supabase,
  tripId,
  userId,
}: {
  dueAt: string;
  supabase: Client;
  tripId: string;
  userId: string;
}) {
  const { data: existing, error } = await supabase
    .from("tasks")
    .select("id")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .eq("task_type", "post_trip")
    .in("status", ["open", "snoozed"])
    .limit(1);

  if (error) {
    throw new Error(error.message);
  }

  if (existing.length > 0) {
    return null;
  }

  const task = await createTask(supabase, {
    due_at: dueAt,
    notes: "Generated content is ready. Review and post the best proof while the trip is fresh.",
    status: "open",
    task_type: "post_trip",
    title: "Post trip content",
    trip_id: tripId,
    user_id: userId,
  });

  const businessContext = await getActiveBusinessContext(supabase, userId);

  if (businessContext && task?.id) {
    await assignOwnedRecordToBusiness(supabase, {
      businessId: businessContext.business.id,
      recordId: task.id,
      table: "tasks",
      userId,
    });
  }

  return task;
}
