import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE_NAME, isAdminEmail, verifySessionToken } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function checkAdminAuth(): Promise<{ isAuthenticated: boolean }> {
  const cookieStore = await cookies();

  // 1. Signed session cookie from the password login
  if (await verifySessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)) {
    return { isAuthenticated: true };
  }

  // 2. Supabase Auth session, if configured
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return { isAuthenticated: isAdminEmail(user?.email) };
  } catch {
    // Supabase auth not configured or session expired
    return { isAuthenticated: false };
  }
}

/** Call at the top of every admin page, so none relies on the middleware alone. */
export async function requireAdmin(): Promise<void> {
  const { isAuthenticated } = await checkAdminAuth();
  if (!isAuthenticated) redirect("/admin/login");
}
