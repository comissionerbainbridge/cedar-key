type DynamicQuery = {
  eq: (column: string, value: unknown) => DynamicQuery;
  order: (column: string, options?: unknown) => DynamicQuery;
  select: (columns?: string) => DynamicQuery;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type Region = {
  id: string;
  name: string;
  slug: string;
  parent_region_id: string | null;
  region_type: "state" | "coast" | "region" | "local_area" | "port";
  description: string | null;
  state: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  active: boolean;
  display_order: number | null;
};

export type Species = {
  id: string;
  common_name: string;
  slug: string;
  scientific_name: string | null;
  category: string | null;
  description: string | null;
  active: boolean;
};

export type RegionSpecies = {
  region_id: string;
  species_id: string;
  seasonal_notes: string | null;
  display_order: number | null;
  species: Species;
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function isTaxonomyUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("regions") ||
    message.includes("species") ||
    message.includes("region_species") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function getActiveRegions(supabase: unknown) {
  const { data, error } = await (dynamicClient(supabase)
    .from("regions")
    .select("*")
    .eq("active", true)
    .order("display_order", { ascending: true }) as unknown as Promise<{
    data: Region[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (isTaxonomyUnavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getActiveSpecies(supabase: unknown) {
  const { data, error } = await (dynamicClient(supabase)
    .from("species")
    .select("*")
    .eq("active", true)
    .order("common_name", { ascending: true }) as unknown as Promise<{
    data: Species[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (isTaxonomyUnavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getSpeciesForRegion(supabase: unknown, regionId: string) {
  const { data, error } = await (dynamicClient(supabase)
    .from("region_species")
    .select("region_id, species_id, seasonal_notes, display_order, species(*)")
    .eq("region_id", regionId)
    .order("display_order", { ascending: true }) as unknown as Promise<{
    data: RegionSpecies[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (isTaxonomyUnavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}
