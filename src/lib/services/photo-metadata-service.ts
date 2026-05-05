import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type PhotoMetadataInsert =
  Database["public"]["Tables"]["photo_metadata"]["Insert"];

export async function createPhotoMetadataStub(
  supabase: Client,
  metadata: PhotoMetadataInsert,
) {
  const { data, error } = await supabase
    .from("photo_metadata")
    .insert(metadata)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
