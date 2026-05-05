import {
  getDemoUsers,
  getSupabaseAdmin,
  isDirectScript,
  removeDemoStorageForUser,
} from "./shared";

export async function resetDemo() {
  const supabase = getSupabaseAdmin();
  const users = await getDemoUsers(supabase);

  for (const user of users) {
    await removeDemoStorageForUser(supabase, user.id);

    const { error } = await supabase.auth.admin.deleteUser(user.id);

    if (error) {
      throw new Error(error.message);
    }
  }

  console.table(
    users.map((user) => ({
      deleted: user.email,
      userId: user.id,
    })),
  );
  console.log(`Deleted ${users.length} CatchLedger demo user(s).`);
}

if (isDirectScript(import.meta.url)) {
  resetDemo().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
