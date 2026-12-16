import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "dlc-session";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const publicRoutes = pathname === "/login" || pathname === "/register";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  let role: "Member" | "Admin" | undefined;
  if (token) {
    try {
      const payload = token.split(".")[0];
      const decoded = JSON.parse(
        Buffer.from(payload, "base64url").toString("utf8"),
      ) as { role?: "Member" | "Admin" };
      role = decoded.role;
    } catch {
      role = undefined;
    }
  }
  const session = token ? { role } : null;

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
