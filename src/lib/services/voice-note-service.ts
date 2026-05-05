import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type VoiceNote = Database["public"]["Tables"]["voice_notes"]["Row"];
export type VoiceNoteInsert =
  Database["public"]["Tables"]["voice_notes"]["Insert"];

export async function createVoiceNote(
  supabase: Client,
  voiceNote: VoiceNoteInsert,
) {
  const { data, error } = await supabase
    .from("voice_notes")
    .insert(voiceNote)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getVoiceNotesForTrip(
  supabase: Client,
  userId: string,
  tripId: string,
) {
  const { data, error } = await supabase
    .from("voice_notes")
    .select("*")
    .eq("user_id", userId)
    .eq("trip_id", tripId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
