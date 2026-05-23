import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";
import { createPreviewSignedUrl } from "@/lib/storage/media-thumbnails";

type Client = SupabaseClient<Database>;

export type ProofFilters = {
  dateFrom?: string;
  dateTo?: string;
  hasGeneratedContent?: "all" | "yes" | "no";
  hasHeroImage?: "all" | "yes" | "no";
  postedStatus?: "all" | "posted" | "unposted";
  species?: string;
  tripType?: string;
  vesselId?: string;
};

export type ProofTrip = Database["public"]["Tables"]["trips"]["Row"] & {
  catchEntries: Array<{
    quantity: number;
    species: string;
  }>;
  generatedContentCount: number;
  heroMedia: {
    id: string;
    mediaType: Database["public"]["Enums"]["media_type"];
    originalFilename: string;
    signedUrl: string | null;
  } | null;
  mediaCount: number;
  vessels: { name: string } | null;
};

function sanitizeSearch(value: string) {
  return value.replaceAll("%", "").replaceAll(",", " ").trim();
}

async function getTripIdsMatchingGeneratedContent(
  supabase: Client,
  userId: string,
) {
  const { data, error } = await supabase
    .from("generated_content")
    .select("trip_id")
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return Array.from(new Set(data.map((row) => row.trip_id)));
}

async function getTripIdsMatchingHeroMedia(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("media_assets")
    .select("trip_id")
    .eq("user_id", userId)
    .eq("is_hero", true);

  if (error) {
    throw new Error(error.message);
  }

  return Array.from(new Set(data.map((row) => row.trip_id)));
}

export async function getProofLibraryTrips(
  supabase: Client,
  userId: string,
  filters: ProofFilters = {},
) {
  let query = supabase
    .from("trips")
    .select(
      `
      *,
      vessels(name)
    `,
    )
    .eq("user_id", userId)
    .order("trip_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.dateFrom) {
    query = query.gte("trip_date", filters.dateFrom);
  }

  if (filters.dateTo) {
    query = query.lte("trip_date", filters.dateTo);
  }

  if (filters.tripType) {
    query = query.ilike("trip_type", `%${sanitizeSearch(filters.tripType)}%`);
  }

  if (filters.vesselId) {
    query = query.eq("vessel_id", filters.vesselId);
  }

  if (filters.postedStatus === "posted") {
    query = query.eq("posting_status", "posted");
  }

  if (filters.postedStatus === "unposted") {
    query = query.neq("posting_status", "posted");
  }

  if (
    filters.hasGeneratedContent === "yes" ||
    filters.hasGeneratedContent === "no"
  ) {
    const ids = await getTripIdsMatchingGeneratedContent(supabase, userId);

    if (filters.hasGeneratedContent === "yes") {
      if (ids.length === 0) {
        return [];
      }
      query = query.in("id", ids);
    } else if (ids.length > 0) {
      query = query.not("id", "in", `(${ids.join(",")})`);
    }
  }

  if (filters.hasHeroImage === "yes" || filters.hasHeroImage === "no") {
    const ids = await getTripIdsMatchingHeroMedia(supabase, userId);

    if (filters.hasHeroImage === "yes") {
      if (ids.length === 0) {
        return [];
      }
      query = query.in("id", ids);
    } else if (ids.length > 0) {
      query = query.not("id", "in", `(${ids.join(",")})`);
    }
  }

  const { data: trips, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const proofTrips = await Promise.all(
    trips.map(async (trip) => {
      const [
        { data: media },
        { count: generatedContentCount },
        { data: catchEntries },
      ] =
        await Promise.all([
          supabase
            .from("media_assets")
            .select("*")
            .eq("user_id", userId)
            .eq("trip_id", trip.id)
            .order("is_hero", { ascending: false })
            .order("is_best_shot", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase
            .from("generated_content")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId)
            .eq("trip_id", trip.id),
          supabase
            .from("catch_entries")
            .select("species, quantity")
            .eq("user_id", userId)
            .eq("trip_id", trip.id)
            .order("created_at", { ascending: true }),
        ]);

      const hero =
        media?.find((asset) => asset.is_hero && asset.media_type === "image") ??
        media?.find((asset) => asset.media_type === "image") ??
        null;

      const signedUrl = hero
        ? await createPreviewSignedUrl(
            supabase,
            hero.storage_bucket,
            hero.storage_path,
          )
        : null;

      return {
        ...trip,
        catchEntries: catchEntries ?? [],
        generatedContentCount: generatedContentCount ?? 0,
        heroMedia: hero
          ? {
              id: hero.id,
              mediaType: hero.media_type,
              originalFilename: hero.original_filename,
              signedUrl,
            }
          : null,
        mediaCount: media?.length ?? 0,
      } satisfies ProofTrip;
    }),
  );

  if (!filters.species) {
    return proofTrips;
  }

  const species = sanitizeSearch(filters.species).toLowerCase();

  return proofTrips.filter((trip) => {
    const tripSpecies = [trip.target_species, trip.actual_species]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const catchSpecies = trip.catchEntries
      .map((entry) => entry.species)
      .join(" ")
      .toLowerCase();

    return tripSpecies.includes(species) || catchSpecies.includes(species);
  });
}

export async function getRecentProofTrips(
  supabase: Client,
  userId: string,
  limit = 3,
) {
  const trips = await getProofLibraryTrips(supabase, userId, {});
  return trips.slice(0, limit);
}
