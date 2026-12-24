import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

const AUTH_ROUTES = ["/login", "/register"];
const PUBLIC_PREFIXES = ["/auth", "/api/cron", "/manifest.json", "/icons"];

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isPublicPath(pathname: string): boolean {
  if (isAuthRoute(pathname)) return true;
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const { url, publishableKey, isConfigured } = getSupabaseConfig();

  // Graceful passthrough when environment variables are not configured yet
  if (!isConfigured) {
    const response = NextResponse.next({ request });
    response.headers.set("x-bandeight-supabase", "unconfigured");
    return response;
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        if (headers) {
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        }
      },
    },
  });

  // Always validate the JWT signature on the server via getClaims()
  const { data } = await supabase.auth.getClaims();
  const userClaims = data?.claims;
  const { pathname, search } = request.nextUrl;

  if (!userClaims && !isPublicPath(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    const intended = `${pathname}${search}`;
    if (intended && intended !== "/") {
      redirectUrl.searchParams.set("next", intended);
    }
    return NextResponse.redirect(redirectUrl);
  }

  if (userClaims && isAuthRoute(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/belajar";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}

