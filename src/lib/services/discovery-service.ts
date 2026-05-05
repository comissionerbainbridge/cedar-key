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
    .select("id, name, slug, description, phone, email, website_url, primary_region_id")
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
    .select("id, name, slug, description, phone, email, website_url, primary_region_id")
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
