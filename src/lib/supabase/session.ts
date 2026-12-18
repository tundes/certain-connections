import "server-only";

import { z } from "zod";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import type { AdminScope, SessionUser } from "@/types";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseMemberByUserId } from "@/lib/supabase/members";

const profileSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["member", "admin"]),
  admin_scope: z.enum(["national", "regional", "local_church"]).nullable(),
  assigned_region_id: z.string().nullable(),
  assigned_church_id: z.string().nullable(),
});

const adminScopeLabels = {
  national: "National Administrator",
  regional: "Regional Administrator",
  local_church: "Local Church Administrator",
} satisfies Record<NonNullable<z.infer<typeof profileSchema>["admin_scope"]>, AdminScope>;

export async function getSupabaseSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError && !isAuthSessionMissingError(authError)) {
    console.error("Supabase user verification failed:", authError.name);
    throw new Error("Unable to verify your sign-in.");
  }
  if (!authData.user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, role, admin_scope, assigned_region_id, assigned_church_id")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (error) {
    console.error("Could not load Supabase profile:", error.code);
    throw new Error("Unable to load your account profile.");
  }
  const profile = profileSchema.safeParse(data);
  if (!profile.success) {
    throw new Error("Your account profile is missing or invalid.");
  }

  if (profile.data.role === "admin") {
    if (!profile.data.admin_scope) {
      throw new Error("Your administrator scope is not configured.");
    }
    return {
      id: profile.data.id,
      role: "Admin",
      adminScope: adminScopeLabels[profile.data.admin_scope],
      authSource: "supabase",
      assignedRegionId: profile.data.assigned_region_id ?? undefined,
      assignedChurchId: profile.data.assigned_church_id ?? undefined,
    };
  }

  const member = await getSupabaseMemberByUserId(profile.data.id);
  if (!member) {
    throw new Error("Your member registration is not available. Contact an administrator.");
  }
  return {
    id: profile.data.id,
    role: "Member",
    adminScope: "National Administrator",
    authSource: "supabase",
    memberId: member.id,
    memberStatus: member.status,
  };
}
