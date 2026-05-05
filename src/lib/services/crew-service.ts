type DynamicQuery = {
  eq: (column: string, value: unknown) => DynamicQuery;
  insert: (values: unknown) => DynamicQuery;
  order: (column: string, options?: unknown) => DynamicQuery;
  select: (columns?: string) => DynamicQuery;
  single: () => Promise<{ data: unknown; error: { message: string } | null }>;
  update: (values: unknown) => DynamicQuery;
};

type DynamicSupabaseClient = {
  from: (table: string) => DynamicQuery;
};

export type CrewMember = {
  id: string;
  business_id: string;
  user_id: string | null;
  role: "first_mate";
  status: "invited" | "active" | "suspended" | "removed" | "declined" | "expired";
  invited_name: string | null;
  invited_email: string | null;
  invited_phone: string | null;
  invited_at: string | null;
  accepted_at: string | null;
  removed_at: string | null;
  created_at: string;
};

function dynamicClient(supabase: unknown) {
  return supabase as DynamicSupabaseClient;
}

function isCrewUnavailable(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return (
    message.includes("business_members") ||
    message.includes("invited_email") ||
    message.includes("schema cache") ||
    message.includes("does not exist")
  );
}

export async function getCrewMembers(supabase: unknown, businessId: string) {
  const { data, error } = await (dynamicClient(supabase)
    .from("business_members")
    .select("*")
    .eq("business_id", businessId)
    .eq("role", "first_mate")
    .order("created_at", { ascending: false }) as unknown as Promise<{
    data: CrewMember[] | null;
    error: { message: string } | null;
  }>);

  if (error) {
    if (isCrewUnavailable(error)) {
      return [];
    }

    throw new Error(error.message);
  }

  return data ?? [];
}

export async function inviteCrewMember(
  supabase: unknown,
  invite: {
    business_id: string;
    invited_by_user_id: string;
    invited_email: string;
    invited_name: string;
    invited_phone: string | null;
  },
) {
  const { data, error } = await dynamicClient(supabase)
    .from("business_members")
    .insert({
      ...invite,
      invited_at: new Date().toISOString(),
      role: "first_mate",
      status: "invited",
      user_id: null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as CrewMember;
}

export async function updateCrewMemberStatus(
  supabase: unknown,
  businessId: string,
  memberId: string,
  status: CrewMember["status"],
) {
  const { data, error } = await dynamicClient(supabase)
    .from("business_members")
    .update({
      removed_at: status === "removed" ? new Date().toISOString() : null,
      status,
    })
    .eq("business_id", businessId)
    .eq("id", memberId)
    .eq("role", "first_mate")
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as CrewMember;
}
