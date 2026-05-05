import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

export type GeneratedContent =
  Database["public"]["Tables"]["generated_content"]["Row"];
export type GeneratedContentInsert =
  Database["public"]["Tables"]["generated_content"]["Insert"];
export type GeneratedContentUpdate =
  Database["public"]["Tables"]["generated_content"]["Update"];
export type ContentType = Database["public"]["Enums"]["content_type"];
export type ContentPlatform = Database["public"]["Enums"]["content_platform"];

type Client = SupabaseClient<Database>;

export async function getGeneratedContentForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("generated_content")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function createGeneratedContent(
  supabase: Client,
  content: GeneratedContentInsert,
) {
  const { data, error } = await supabase
    .from("generated_content")
    .insert(content)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateGeneratedContent(
  supabase: Client,
  userId: string,
  contentId: string,
  content: GeneratedContentUpdate,
) {
  const { data, error } = await supabase
    .from("generated_content")
    .update(content)
    .eq("id", contentId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getGeneratedContentById(
  supabase: Client,
  userId: string,
  contentId: string,
) {
  const { data, error } = await supabase
    .from("generated_content")
    .select("*")
    .eq("id", contentId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function deleteGeneratedContent(
  supabase: Client,
  userId: string,
  contentId: string,
) {
  const { error } = await supabase
    .from("generated_content")
    .delete()
    .eq("id", contentId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
}
