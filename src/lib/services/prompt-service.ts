import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type PromptQuestion =
  Database["public"]["Tables"]["prompt_questions"]["Row"];
export type PromptResponse =
  Database["public"]["Tables"]["prompt_responses"]["Row"];
export type PromptResponseInsert =
  Database["public"]["Tables"]["prompt_responses"]["Insert"];

export type PromptResponseWithQuestion = PromptResponse & {
  prompt_questions: Pick<PromptQuestion, "category" | "question_text"> | null;
};

export async function getActivePromptQuestions(supabase: Client) {
  const { data, error } = await supabase
    .from("prompt_questions")
    .select("*")
    .eq("active", true)
    .order("category", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getPromptResponsesForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("prompt_responses")
    .select("*, prompt_questions(category, question_text)")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as PromptResponseWithQuestion[];
}

export async function replacePromptResponsesForTrip({
  responses,
  supabase,
  tripId,
  userId,
}: {
  responses: PromptResponseInsert[];
  supabase: Client;
  tripId: string;
  userId: string;
}) {
  const { error: deleteError } = await supabase
    .from("prompt_responses")
    .delete()
    .eq("user_id", userId)
    .eq("trip_id", tripId);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  if (responses.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("prompt_responses")
    .insert(responses)
    .select();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
