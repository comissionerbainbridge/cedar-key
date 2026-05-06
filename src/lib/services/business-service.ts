type DynamicQuery = {
  select: (columns?: string) => DynamicQuery;
  insert: (values: unknown) => DynamicQuery;
  update: (values: unknown) => DynamicQuery;
  upsert: (values: unknown, options?: unknown) => DynamicQuery;
  eq: (column: string, value: unknown) => DynamicQuery;
  order: (column: string, options?: unknown) => DynamicQuery;
  limit: (count: number) => DynamicQuery;
  maybeSingle: () => Promise<{ data: unknown; error: Error | null }>;
  single: () => Promise<{ data: unknown; error: Error | null }>;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type BusinessRole =
  | "owner"
  | "admin"
  | "captain"
  | "first_mate"
  | "content_manager";

export type BusinessMemberStatus =
  | "invited"
  | "active"
  | "suspended"
  | "removed"
  | "declined"
  | "expired";

export type BusinessContext = {
  business: {
    id: string;
    name: string;
    slug: string;
    owner_user_id: string;
    primary_region_id: string | null;
  };
  member: {
    id: string;
    role: BusinessRole;
    status: BusinessMemberStatus;
  };
  captainProfile: {
    id: string;
    display_name: string;
  } | null;
};

type BusinessMemberRow = {
  id: string;
  business_id: string;
  role: BusinessRole;
  status: BusinessMemberStatus;
  businesses:
    | {
        id: string;
        name: string;
        slug: string;
        owner_user_id: string;
        primary_region_id: string | null;
        active: boolean;
      }
    | Array<{
        id: string;
        name: string;
        slug: string;
        owner_user_id: string;
        primary_region_id: string | null;
        active: boolean;
      }>;
};

type CaptainProfileRow = {
  id: string;
  display_name: string;
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function errorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }

  return "";
}

function isBusinessBridgeUnavailable(error: unknown) {
  const message = errorMessage(error).toLowerCase();

  return (
    message.includes("businesses") ||
    message.includes("business_members") ||
    message.includes("captain_profiles") ||
    message.includes("business_captains") ||
    message.includes("business_id") ||
    message.includes("does not exist") ||
    message.includes("schema cache")
  );
}

function first<T>(value: T | T[]) {
  return Array.isArray(value) ? value[0] : value;
}

function toSlug(value: string, suffix: string) {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${normalized || "catchledger-business"}-${suffix.slice(0, 8)}`;
}

async function getCaptainProfile(supabase: unknown, userId: string) {
  const { data, error } = await dynamicClient(supabase)
    .from("captain_profiles")
    .select("id, display_name")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isBusinessBridgeUnavailable(error)) {
      return null;
    }

    throw error;
  }

  return (data as CaptainProfileRow | null) ?? null;
}

export async function getActiveBusinessContext(
  supabase: unknown,
  userId: string,
): Promise<BusinessContext | null> {
  const { data, error } = await dynamicClient(supabase)
    .from("business_members")
    .select(
      "id, business_id, role, status, businesses(id, name, slug, owner_user_id, primary_region_id, active)",
    )
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (isBusinessBridgeUnavailable(error)) {
      return null;
    }

    throw error;
  }

  if (!data) {
    return null;
  }

  const member = data as BusinessMemberRow;
  const business = first(member.businesses);

  if (!business?.active) {
    return null;
  }

  return {
    business: {
      id: business.id,
      name: business.name,
      slug: business.slug,
      owner_user_id: business.owner_user_id,
      primary_region_id: business.primary_region_id,
    },
    member: {
      id: member.id,
      role: member.role,
      status: member.status,
    },
    captainProfile: await getCaptainProfile(supabase, userId),
  };
}

export async function ensureSoloBusinessForUser(
  supabase: unknown,
  {
    businessName,
    captainName,
    phone,
    primaryRegionId,
    userId,
    websiteUrl,
  }: {
    businessName: string | null;
    captainName: string | null;
    phone: string | null;
    primaryRegionId?: string | null;
    userId: string;
    websiteUrl: string | null;
  },
): Promise<BusinessContext | null> {
  const name = businessName || captainName || "CatchLedger Charter";
  const displayName = captainName || businessName || "Captain";
  const existing = await getActiveBusinessContext(supabase, userId);

  if (existing) {
    const { error: updateError } = await dynamicClient(supabase)
      .from("businesses")
      .update({
        name,
        phone,
        primary_region_id: primaryRegionId ?? existing.business.primary_region_id,
        website_url: websiteUrl,
      })
      .eq("id", existing.business.id)
      .select("id")
      .single();

    if (updateError) {
      if (isBusinessBridgeUnavailable(updateError)) {
        return null;
      }

      throw updateError;
    }

    const { error: captainUpdateError } = await dynamicClient(supabase)
      .from("captain_profiles")
      .upsert(
        {
          user_id: userId,
          display_name: displayName,
        },
        { onConflict: "user_id" },
      )
      .select("id")
      .single();

    if (captainUpdateError) {
      if (isBusinessBridgeUnavailable(captainUpdateError)) {
        return null;
      }

      throw captainUpdateError;
    }

    return {
      ...existing,
      business: {
        ...existing.business,
        name,
      },
      captainProfile: await getCaptainProfile(supabase, userId),
    };
  }

  const { data: businessData, error: businessError } = await dynamicClient(
    supabase,
  )
    .from("businesses")
    .insert({
      name,
      owner_user_id: userId,
      phone,
      primary_region_id: primaryRegionId,
      slug: toSlug(name, userId),
      website_url: websiteUrl,
    })
    .select("id, name, slug, owner_user_id, primary_region_id")
    .single();

  if (businessError) {
    if (isBusinessBridgeUnavailable(businessError)) {
      return null;
    }

    throw businessError;
  }

  const business = businessData as BusinessContext["business"];

  const { data: memberData, error: memberError } = await dynamicClient(supabase)
    .from("business_members")
    .insert({
      accepted_at: new Date().toISOString(),
      business_id: business.id,
      role: "owner",
      status: "active",
      user_id: userId,
    })
    .select("id, role, status")
    .single();

  if (memberError) {
    if (isBusinessBridgeUnavailable(memberError)) {
      return null;
    }

    throw memberError;
  }

  const { data: captainData, error: captainError } = await dynamicClient(
    supabase,
  )
    .from("captain_profiles")
    .upsert(
      {
        display_name: displayName,
        user_id: userId,
      },
      { onConflict: "user_id" },
    )
    .select("id, display_name")
    .single();

  if (captainError) {
    if (isBusinessBridgeUnavailable(captainError)) {
      return null;
    }

    throw captainError;
  }

  const captainProfile = captainData as CaptainProfileRow;
  const { error: linkError } = await dynamicClient(supabase)
    .from("business_captains")
    .upsert(
      {
        business_id: business.id,
        captain_profile_id: captainProfile.id,
        primary_captain: true,
        status: "active",
      },
      { onConflict: "business_id,captain_profile_id" },
    )
    .select("id")
    .single();

  if (linkError) {
    if (isBusinessBridgeUnavailable(linkError)) {
      return null;
    }

    throw linkError;
  }

  return {
    business,
    captainProfile,
    member: memberData as BusinessContext["member"],
  };
}

export async function assignVesselToBusiness(
  supabase: unknown,
  {
    businessId,
    userId,
    vesselId,
  }: {
    businessId: string;
    userId: string;
    vesselId: string;
  },
) {
  const { error } = await dynamicClient(supabase)
    .from("vessels")
    .update({ business_id: businessId })
    .eq("id", vesselId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) {
    if (isBusinessBridgeUnavailable(error)) {
      return;
    }

    throw error;
  }
}

export async function assignOwnedRecordToBusiness(
  supabase: unknown,
  {
    businessId,
    recordId,
    table,
    userId,
  }: {
    businessId: string;
    recordId: string;
    table: string;
    userId: string;
  },
) {
  const { error } = await dynamicClient(supabase)
    .from(table)
    .update({ business_id: businessId })
    .eq("id", recordId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) {
    if (isBusinessBridgeUnavailable(error)) {
      return;
    }

    throw error;
  }
}

export async function assignTripOwnedRecordsToBusiness(
  supabase: unknown,
  {
    businessId,
    table,
    tripId,
    userId,
  }: {
    businessId: string;
    table: string;
    tripId: string;
    userId: string;
  },
) {
  const { error } = await (dynamicClient(supabase)
    .from(table)
    .update({ business_id: businessId })
    .eq("trip_id", tripId)
    .eq("user_id", userId)
    .select("id") as unknown as Promise<{ error: Error | null }>);

  if (error) {
    if (isBusinessBridgeUnavailable(error)) {
      return;
    }

    throw error;
  }
}
