import "server-only";

import { cookies } from "next/headers";
import type { AdminScope, SessionUser } from "@/types";
import { signSessionToken, verifySessionToken } from "@/lib/session-token";
import { demoAccountsEnabled } from "@/lib/demo-auth";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getSupabaseSessionUser } from "@/lib/supabase/session";

const SESSION_COOKIE = "dlc-session";
export { signSessionToken, verifySessionToken };

export async function getSession() {
  if (getSupabaseConfig()) {
    const user = await getSupabaseSessionUser();
    if (user) return user;
  }

  if (!demoAccountsEnabled) return null;
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function createSession(user: SessionUser) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export function getDemoMemberId() {
  return "DLUK-2024-001";
}

export function createAdminSession(scope: AdminScope): SessionUser {
  return {
    id: `demo-${scope.toLowerCase().replaceAll(" ", "-")}`,
    role: "Admin",
    adminScope: scope,
    authSource: "demo",
    assignedRegionId:
      scope === "Regional Administrator" ? "REG-BOROUGH" : undefined,
    assignedChurchId:
      scope === "Local Church Administrator" ? "CH-BOROUGH-01" : undefined,
  };
}

export function createMemberSession(): SessionUser {
  return {
    id: "demo-member",
    role: "Member",
    adminScope: "National Administrator",
    authSource: "demo",
    memberId: getDemoMemberId(),
    memberStatus: "Active",
  };
}

export { SESSION_COOKIE };
