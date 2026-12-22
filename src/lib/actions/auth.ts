"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  isAdminEmail,
} from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/** Constant-time comparison; hashing first gives both sides the same length. */
function isSamePassword(input: string, expected: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(input), hash(expected));
}

export async function loginAdminAction(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return { success: false, error: "Email and password are required" };
  }

  // 1. Email and ADMIN_PASSWORD. Disabled while ADMIN_PASSWORD is not set.
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword && isAdminEmail(email) && isSamePassword(password, adminPassword)) {
    const token = await createSessionToken();
    if (token) {
      const cookieStore = await cookies();
      cookieStore.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE_SECONDS,
        path: "/",
      });

      return { success: true };
    }
  }

  // 2. Try Supabase Auth if credentials match Supabase user
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error && data.user) {
      if (isAdminEmail(data.user.email)) {
        return { success: true };
      } else {
        await supabase.auth.signOut();
        return { success: false, error: "Email is not authorized as admin." };
      }
    }
  } catch {
    // Supabase auth error
  }

  return { success: false, error: "Invalid admin email or password." };
}

export async function logoutAdminAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);

  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (e) {
    // ignore
  }

  redirect("/admin/login");
}
