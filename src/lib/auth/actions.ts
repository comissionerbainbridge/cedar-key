"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isUsernameAvailable } from "@/lib/services/profile-service";
import { createClient } from "@/lib/supabase/server";

type AuthState = {
  error?: string;
  message?: string;
};

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

function isValidUsername(username: string) {
  return /^[a-z0-9][a-z0-9_-]{2,29}$/.test(username);
}

export async function signIn(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = getString(formData, "email");
  const password = getString(formData, "password");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUp(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = getString(formData, "email");
  const password = getString(formData, "password");
  const username = normalizeUsername(getString(formData, "username"));

  if (!email || !password || !username) {
    return { error: "Username, email, and password are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();

  if (!isValidUsername(username)) {
    return {
      error:
        "Username must be 3-30 characters and use letters, numbers, underscores, or hyphens.",
    };
  }

  const available = await isUsernameAvailable(supabase, username);

  if (!available) {
    return { error: "That username is already taken." };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
      },
      emailRedirectTo: `${getOrigin()}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {
    message: "Account created. You can sign in now.",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/sign-in");
}

export async function sendPasswordReset(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = getString(formData, "email");

  if (!email) {
    return { error: "Email is required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getOrigin()}/auth/callback`,
  });

  if (error) {
    return { error: error.message };
  }

  return { message: "Password reset instructions sent." };
}
