"use server";

import { revalidatePath } from "next/cache";
import {
  assignOwnedRecordToBusiness,
  getActiveBusinessContext,
} from "@/lib/services/business-service";
import {
  completeTask,
  createTask,
  snoozeTask,
  type TaskType,
} from "@/lib/services/task-service";
import { createClient } from "@/lib/supabase/server";

export type TaskFormState = {
  error?: string;
  message?: string;
};

const taskTypes = new Set<TaskType>([
  "post_trip",
  "follow_up_customer",
  "reuse_trip_proof",
  "request_testimonial",
]);

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function nullableText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value.length ? value : null;
}

function nullableDateTime(formData: FormData, key: string) {
  const value = text(formData, key);
  return value ? new Date(value).toISOString() : null;
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You need to sign in before managing reminders.");
  }

  return { supabase, userId: user.id };
}

function getTaskType(formData: FormData) {
  const taskType = text(formData, "task_type") as TaskType;

  if (!taskTypes.has(taskType)) {
    throw new Error("Choose a valid task type.");
  }

  return taskType;
}

export async function createTaskAction(
  _previousState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  try {
    const title = text(formData, "title");

    if (!title) {
      return { error: "Task title is required." };
    }

    const { supabase, userId } = await requireUser();
    const businessContext = await getActiveBusinessContext(supabase, userId);
    const task = await createTask(supabase, {
      customer_id: null,
      due_at: nullableDateTime(formData, "due_at"),
      notes: nullableText(formData, "notes"),
      status: "open",
      task_type: getTaskType(formData),
      title,
      trip_id: nullableText(formData, "trip_id"),
      user_id: userId,
    });

    if (businessContext) {
      await assignOwnedRecordToBusiness(supabase, {
        businessId: businessContext.business.id,
        recordId: task.id,
        table: "tasks",
        userId,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/reminders");
    return { message: "Reminder created." };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to create reminder.",
    };
  }
}

export async function completeTaskAction(formData: FormData) {
  const taskId = text(formData, "task_id");
  const { supabase, userId } = await requireUser();
  await completeTask(supabase, userId, taskId);
  revalidatePath("/dashboard");
  revalidatePath("/reminders");
}

export async function snoozeTaskAction(formData: FormData) {
  const taskId = text(formData, "task_id");
  const days = Number(text(formData, "days") || "1");
  const snoozedUntil = new Date();
  snoozedUntil.setDate(snoozedUntil.getDate() + (Number.isFinite(days) ? days : 1));

  const { supabase, userId } = await requireUser();
  await snoozeTask(supabase, userId, taskId, snoozedUntil.toISOString());
  revalidatePath("/dashboard");
  revalidatePath("/reminders");
}
