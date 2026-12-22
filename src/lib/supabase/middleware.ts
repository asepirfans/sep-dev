import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, isAdminEmail, verifySessionToken } from "@/lib/auth/session";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const isAuthRoute = request.nextUrl.pathname.startsWith("/admin/login");
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin") && !isAuthRoute;

  // 1. Signed admin session cookie
  const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  let isUserAuthenticated = await verifySessionToken(adminCookie);

  // 2. Check Supabase auth if configured and not yet authenticated
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isUserAuthenticated && supabaseUrl && supabaseKey) {
    try {
      const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
              supabaseResponse = NextResponse.next({
                request,
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
              );
            },
          },
        }
      );

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (isAdminEmail(user?.email)) {
        isUserAuthenticated = true;
      }
    } catch (err) {
      // ignore
    }
  }

  // If trying to access /admin and NOT authenticated, redirect to /admin/login
  if (isAdminRoute && !isUserAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // If already authenticated and visiting /admin/login, redirect to /admin dashboard
  if (isAuthRoute && isUserAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
