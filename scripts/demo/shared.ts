import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import type { DemoCaptain } from "../../demo/content/types";
import type { Database } from "../../supabase/database.types";

export const DEMO_EMAIL_DOMAIN = "demo.catchledger.local";
export const DEMO_SEED_FLAG = "DEMO_SEED_ENABLED";

type SupabaseAdmin = ReturnType<typeof createClient<Database>>;
type DeleteByUserClient = {
  from: (table: string) => {
    delete: () => {
      eq: (
        column: string,
        value: string,
      ) => Promise<{ error: { message: string } | null }>;
    };
  };
};

function parseEnvFile(path: string) {
  try {
    const contents = readFileSync(path, "utf8");

    for (const rawLine of contents.split(/\r?\n/)) {
      const line = rawLine.trim();

      if (!line || line.startsWith("#")) {
        continue;
      }

      const equalsIndex = line.indexOf("=");

      if (equalsIndex === -1) {
        continue;
      }

      const key = line.slice(0, equalsIndex).trim();
      const value = line.slice(equalsIndex + 1).trim().replace(/^["']|["']$/g, "");

      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Local env files are optional for CI and Vercel contexts.
  }
}

export function loadDemoEnv() {
  parseEnvFile(resolve(process.cwd(), ".env.local"));
  parseEnvFile(resolve(process.cwd(), ".env"));
}

export function isDirectScript(importMetaUrl: string) {
  return importMetaUrl === pathToFileURL(process.argv[1]).href;
}

export function requireDemoSeedEnabled() {
  if (process.env[DEMO_SEED_FLAG] !== "true") {
    throw new Error(
      `Refusing to run demo seed script without ${DEMO_SEED_FLAG}=true.`,
    );
  }
}

export function getSupabaseAdmin() {
  loadDemoEnv();
  requireDemoSeedEnabled();

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error("Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL.");
  }

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY for demo seeding.");
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function getDemoUsers(supabase: SupabaseAdmin) {
  const users = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(error.message);
    }

    users.push(
      ...data.users.filter((user) =>
        user.email?.endsWith(`@${DEMO_EMAIL_DOMAIN}`),
      ),
    );

    if (data.users.length < perPage) {
      break;
    }

    page += 1;
  }

  return users;
}

export async function ensureDemoUser(
  supabase: SupabaseAdmin,
  captain: DemoCaptain,
) {
  const existing = (await getDemoUsers(supabase)).find(
    (user) => user.email === captain.email,
  );

  if (existing) {
    const { data, error } = await supabase.auth.admin.updateUserById(
      existing.id,
      {
        email: captain.email,
        email_confirm: true,
        password: captain.password,
        user_metadata: {
          business_name: captain.profile.businessName,
          captain_name: captain.profile.captainName,
          demo: true,
        },
      },
    );

    if (error) {
      throw new Error(error.message);
    }

    return data.user;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: captain.email,
    email_confirm: true,
    password: captain.password,
    user_metadata: {
      business_name: captain.profile.businessName,
      captain_name: captain.profile.captainName,
      demo: true,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data.user;
}

async function listStoragePaths(
  supabase: SupabaseAdmin,
  bucket: string,
  prefix: string,
) {
  const found: string[] = [];

  async function walk(path: string) {
    const { data, error } = await supabase.storage.from(bucket).list(path, {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });

    if (error) {
      return;
    }

    for (const item of data) {
      const itemPath = path ? `${path}/${item.name}` : item.name;

      if (item.id) {
        found.push(itemPath);
      } else {
        await walk(itemPath);
      }
    }
  }

  await walk(prefix);
  return found;
}

export async function removeDemoStorageForUser(
  supabase: SupabaseAdmin,
  userId: string,
) {
  for (const bucket of ["trip-media", "vessel-photos", "profile-photos"]) {
    const paths = await listStoragePaths(supabase, bucket, userId);

    if (paths.length > 0) {
      const { error } = await supabase.storage.from(bucket).remove(paths);

      if (error) {
        throw new Error(error.message);
      }
    }
  }
}

export async function clearUserAppRows(
  supabase: SupabaseAdmin,
  userId: string,
) {
  const tableOrder = [
    "gear_inventory_items",
    "giveaways",
    "field_test_episodes",
    "regional_insights",
    "captain_follows",
    "published_posts",
    "prompt_responses",
    "photo_metadata",
    "voice_notes",
    "captain_logs",
    "trip_conditions",
    "catch_entries",
    "tasks",
    "generated_content",
    "media_assets",
    "trips",
    "customers",
    "vessels",
  ];

  for (const table of tableOrder) {
    const { error } = await (supabase as unknown as DeleteByUserClient)
      .from(table)
      .delete()
      .eq("user_id", userId);

    if (error) {
      throw new Error(`Failed clearing ${table}: ${error.message}`);
    }
  }
}
