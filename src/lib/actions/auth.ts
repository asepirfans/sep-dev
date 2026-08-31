"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export async function loginAdminAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "Email and password are required" };
  }

  // 1. Check against ADMIN_PASSWORD from env or default admin credentials
  const defaultAdminPassword = process.env.ADMIN_PASSWORD || "admin12345";
  const allowedEmails = (process.env.ADMIN_EMAILS || "asepirfans.9c@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase());

  if (
    allowedEmails.includes(email.trim().toLowerCase()) &&
    password === defaultAdminPassword
  ) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return { success: true };
  }

  // 2. Try Supabase Auth if credentials match Supabase user
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error && data.user) {
      if (allowedEmails.includes(data.user.email?.toLowerCase() || "")) {
        return { success: true };
      } else {
        return { success: false, error: "Email is not authorized as admin." };
      }
    }
  } catch (err: any) {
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
