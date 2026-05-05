import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../../../supabase/database.types";

type Client = SupabaseClient<Database>;

export type PublicCaptainProfile =
  Database["public"]["Functions"]["get_public_captain_profile"]["Returns"][number] & {
    profilePhotoSignedUrl: string | null;
  };
export type PublicVessel =
  Database["public"]["Functions"]["get_public_captain_vessels"]["Returns"][number] & {
    photoSignedUrl: string | null;
  };
export type PublicCatchStat =
  Database["public"]["Functions"]["get_public_captain_catch_stats"]["Returns"][number] & {
    trophyPhotoSignedUrl: string | null;
  };

async function signedVesselPhotoUrl(
  supabase: Client,
  vessel: {
    photo_storage_bucket: null | string;
    photo_storage_path: null | string;
  },
) {
  if (!vessel.photo_storage_bucket || !vessel.photo_storage_path) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(vessel.photo_storage_bucket)
    .createSignedUrl(vessel.photo_storage_path, 60 * 60);

  return error ? null : data.signedUrl;
}

async function signedProfilePhotoUrl(
  supabase: Client,
  profile: {
    profile_photo_storage_bucket: null | string;
    profile_photo_storage_path: null | string;
  },
) {
  if (
    !profile.profile_photo_storage_bucket ||
    !profile.profile_photo_storage_path
  ) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(profile.profile_photo_storage_bucket)
    .createSignedUrl(profile.profile_photo_storage_path, 60 * 60);

  return error ? null : data.signedUrl;
}

export async function getPublicCaptainProfile(
  supabase: Client,
  captainId: string,
) {
  const { data, error } = await supabase.rpc("get_public_captain_profile", {
    captain_id: captainId,
  });

  if (error) {
    throw new Error(error.message);
  }

  const profile = data[0] ?? null;

  if (!profile) {
    return null;
  }

  return {
    ...profile,
    profilePhotoSignedUrl: await signedProfilePhotoUrl(supabase, profile),
  };
}

export async function getPublicCaptainVessels(
  supabase: Client,
  captainId: string,
) {
  const { data, error } = await supabase.rpc("get_public_captain_vessels", {
    captain_id: captainId,
  });

  if (error) {
    throw new Error(error.message);
  }

  return Promise.all(
    data.map(async (vessel) => ({
      ...vessel,
      photoSignedUrl: await signedVesselPhotoUrl(supabase, vessel),
    })),
  );
}

export async function getPublicCaptainVessel(
  supabase: Client,
  captainId: string,
  vesselId: string,
) {
  const { data, error } = await supabase.rpc("get_public_captain_vessel", {
    captain_id: captainId,
    vessel_id: vesselId,
  });

  if (error) {
    throw new Error(error.message);
  }

  const vessel = data[0] ?? null;

  if (!vessel) {
    return null;
  }

  return {
    ...vessel,
    photoSignedUrl: await signedVesselPhotoUrl(supabase, vessel),
  };
}

export async function getPublicCaptainCatchStats(
  supabase: Client,
  captainId: string,
) {
  const { data, error } = await supabase.rpc(
    "get_public_captain_catch_stats",
    {
      captain_id: captainId,
    },
  );

  if (error) {
    throw new Error(error.message);
  }

  return Promise.all(
    data.map(async (stat) => {
      const trophyPhotoSignedUrl =
        stat.trophy_photo_storage_bucket && stat.trophy_photo_storage_path
          ? await signedVesselPhotoUrl(supabase, {
              photo_storage_bucket: stat.trophy_photo_storage_bucket,
              photo_storage_path: stat.trophy_photo_storage_path,
            })
          : null;

      return {
        ...stat,
        trophyPhotoSignedUrl,
      } satisfies PublicCatchStat;
    }),
  );
}
