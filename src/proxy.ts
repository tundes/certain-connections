import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session-token";

const SESSION_COOKIE = "dlc-session";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const publicRoutes = pathname === "/login" || pathname === "/register";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);

  if (!session && !publicRoutes) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  if (session && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (session) {
    const adminOnly =
      pathname.startsWith("/members") ||
      pathname.startsWith("/reports") ||
      pathname.startsWith("/regions");
    if (session.role === "Member" && adminOnly) {
      return NextResponse.redirect(new URL("/restricted", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/(app)/:path*",
    "/profile",
    "/churches",
    "/reports",
    "/regions",
    "/transfers",
    "/settings",
    "/restricted",
  ],
};
