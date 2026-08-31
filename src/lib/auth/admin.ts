import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "admin_session";

export async function checkAdminAuth() {
  const cookieStore = await cookies();
  const customSession = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  // 1. Check custom admin session token/cookie
  if (customSession === "authenticated") {
    return { isAuthenticated: true, user: { email: "asepirfans.9c@gmail.com" } };
  }

  // 2. Check Supabase Auth session if configured
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user && user.email) {
      const allowedEmails = (process.env.ADMIN_EMAILS || "asepirfans.9c@gmail.com")
        .split(",")
        .map((e) => e.trim().toLowerCase());

      if (allowedEmails.includes(user.email.toLowerCase())) {
        return { isAuthenticated: true, user };
      }
    }
  } catch (error) {
    // Supabase auth not configured or session expired
  }

  return { isAuthenticated: false, user: null };
}
