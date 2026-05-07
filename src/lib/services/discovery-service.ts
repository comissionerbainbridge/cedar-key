import type { Region, Species } from "@/lib/services/taxonomy-service";

type DynamicQuery = {
  eq: (column: string, value: unknown) => DynamicQuery;
  limit: (count: number) => DynamicQuery;
  maybeSingle: () => Promise<{ data: unknown; error: { message: string } | null }>;
  order: (column: string, options?: unknown) => DynamicQuery;
  select: (columns?: string) => DynamicQuery;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type PublicBusiness = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
  logo_url?: string | null;
  cover_image_url?: string | null;
  primary_region_id: string | null;
};

export type DirectoryListing = {
  id: string;
  business_name: string;
  slug: string;
  region_id: string | null;
  city: string | null;
  state: string | null;
  public_phone: string | null;
  public_email: string | null;
  public_website_url: string | null;
  charter_types: unknown;
  claim_status: "unclaimed" | "claim_requested" | "claimed" | "rejected" | "hidden";
};

export type DiscoveryOffering = {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  base_price: number | null;
  max_guests: number | null;
  charter_type: string | null;
  default_region_id: string | null;
};

export type DiscoveryBusinessRegion = {
  business_id: string;
  region_id: string;
  relationship_type: string;
};

export type DiscoveryRegionSpecies = {
  region_id: string;
  species_id: string;
  seasonal_notes: string | null;
  display_order: number | null;
};

export type RegionDiscoveryData = {
  regions: Region[];
  species: Species[];
  regionSpecies: DiscoveryRegionSpecies[];
  businesses: PublicBusiness[];
  businessRegions: DiscoveryBusinessRegion[];
  offerings: DiscoveryOffering[];
  directoryListings: DirectoryListing[];
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function unavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("directory_listings") ||
    message.includes("regions") ||
    message.includes("species") ||
    message.includes("businesses") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function getRegionBySlug(supabase: unknown, slug: string) {
  const { data, error } = await dynamicClient(supabase)
    .from("regions")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    if (unavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data as Region | null;
}

export async function getSpeciesBySlug(supabase: unknown, slug: string) {
  const { data, error } = await dynamicClient(supabase)
    .from("species")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    if (unavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data as Species | null;
}

export async function getPublicBusinessBySlug(supabase: unknown, slug: string) {
  const { data, error } = await dynamicClient(supabase)
    .from("businesses")
    .select("id, name, slug, description, phone, email, website_url, logo_url, cover_image_url, primary_region_id")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    if (unavailable(error)) {
      return null;
    }

    throw new Error(error.message);
  }

  return data as PublicBusiness | null;
}

export async function getBusinessesForRegion(
  supabase: unknown,
  regionId: string,
) {
  const { data, error } = await (dynamicClient(supabase)
    .from("businesses")
    .select("id, name, slug, description, phone, email, website_url, logo_url, cover_image_url, primary_region_id")
    .eq("primary_region_id", regionId)
    .eq("active", true)
    .order("name", { ascending: true })
    .limit(50) as unknown as Promise<{
    data: PublicBusiness[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (unavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getRegionDiscoveryData(
  supabase: unknown,
): Promise<RegionDiscoveryData> {
  const client = dynamicClient(supabase);
  const [
    regionsResult,
    speciesResult,
    regionSpeciesResult,
    businessesResult,
    businessRegionsResult,
    offeringsResult,
    listingsResult,
  ] = await Promise.all([
    client
      .from("regions")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true }) as unknown as Promise<{
      data: Region[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("species")
      .select("*")
      .eq("active", true)
      .order("common_name", { ascending: true }) as unknown as Promise<{
      data: Species[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("region_species")
      .select("region_id, species_id, seasonal_notes, display_order")
      .order("display_order", { ascending: true }) as unknown as Promise<{
      data: DiscoveryRegionSpecies[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("businesses")
      .select("id, name, slug, description, phone, email, website_url, logo_url, cover_image_url, primary_region_id")
      .eq("active", true)
      .order("name", { ascending: true }) as unknown as Promise<{
      data: PublicBusiness[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("business_regions")
      .select("business_id, region_id, relationship_type") as unknown as Promise<{
      data: DiscoveryBusinessRegion[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("trip_offerings")
      .select("id, business_id, title, description, duration_minutes, base_price, max_guests, charter_type, default_region_id")
      .eq("active", true)
      .order("title", { ascending: true }) as unknown as Promise<{
      data: DiscoveryOffering[] | null;
      error: { message: string } | null;
    }>,
    client
      .from("directory_listings")
      .select("*")
      .eq("visibility_status", "visible")
      .order("business_name", { ascending: true }) as unknown as Promise<{
      data: DirectoryListing[] | null;
      error: { message: string } | null;
    }>,
  ]);

  const results = [
    regionsResult,
    speciesResult,
    regionSpeciesResult,
    businessesResult,
    businessRegionsResult,
    offeringsResult,
    listingsResult,
  ];
  const hardError = results.find((result) => result.error && !unavailable(result.error));

  if (hardError?.error) {
    throw new Error(hardError.error.message);
  }

  return {
    regions: regionsResult.error ? [] : regionsResult.data ?? [],
    species: speciesResult.error ? [] : speciesResult.data ?? [],
    regionSpecies: regionSpeciesResult.error ? [] : regionSpeciesResult.data ?? [],
    businesses: businessesResult.error ? [] : businessesResult.data ?? [],
    businessRegions: businessRegionsResult.error
      ? []
      : businessRegionsResult.data ?? [],
    offerings: offeringsResult.error ? [] : offeringsResult.data ?? [],
    directoryListings: listingsResult.error ? [] : listingsResult.data ?? [],
  };
}

export async function getDirectoryListingsForRegion(
  supabase: unknown,
  regionId: string,
) {
  const { data, error } = await (dynamicClient(supabase)
    .from("directory_listings")
    .select("*")
    .eq("region_id", regionId)
    .eq("visibility_status", "visible")
    .order("business_name", { ascending: true })
    .limit(50) as unknown as Promise<{
    data: DirectoryListing[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (unavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}
