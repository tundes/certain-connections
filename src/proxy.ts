import { NextResponse, type NextRequest } from "next/server";
import { demoAccountsEnabled } from "@/lib/demo-auth";
import { verifySessionToken } from "@/lib/session-token";
import { updateSession } from "@/lib/supabase/proxy";

const SESSION_COOKIE = "dlc-session";

export async function proxy(request: NextRequest) {
  const { response, authenticated: supabaseAuthenticated } = await updateSession(request);
  const pathname = request.nextUrl.pathname;
  const demoProxyRoutes = [
    "/",
    "/login",
    "/register",
    "/profile",
    "/churches",
    "/reports",
    "/regions",
    "/transfers",
    "/settings",
    "/restricted",
  ];
  if (
    !demoProxyRoutes.includes(pathname) &&
    pathname !== "/app" &&
    !pathname.startsWith("/app/")
  ) {
    return response;
  }

  function redirect(url: URL) {
    const redirectResponse = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    for (const header of ["cache-control", "expires", "pragma"]) {
      const value = response.headers.get(header);
      if (value) redirectResponse.headers.set(header, value);
    }
    return redirectResponse;
  }

  const publicRoutes = pathname === "/login" || pathname === "/register";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = demoAccountsEnabled ? verifySessionToken(token) : null;
  const authenticated = Boolean(session || supabaseAuthenticated);

  if (!authenticated && !publicRoutes) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return redirect(login);
  }
  if (authenticated && pathname === "/login") {
    return redirect(new URL("/dashboard", request.url));
  }

  if (session) {
    const adminOnly =
      pathname.startsWith("/members") ||
      pathname.startsWith("/reports") ||
      pathname.startsWith("/regions");
    if (session.role === "Member" && adminOnly) {
      return redirect(new URL("/restricted", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
