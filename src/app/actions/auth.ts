"use server";

import { redirect } from "next/navigation";
import { demoAccountsEnabled, demoCredentials } from "@/lib/demo-auth";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  createAdminSession,
  createMemberSession,
  createSession,
  destroySession,
  getSession,
} from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import type { AdminScope, Role } from "@/types";

export async function loginAction(_state: { message: string }, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid login details." };
  }

  if (formData.get("authMode") === "demo") {
    if (!demoAccountsEnabled) return { message: "Demo accounts are disabled." };
    const role = formData.get("role") === "Member" ? "Member" : "Admin";
    const requestedScope = String(formData.get("adminScope") ?? "");
    const scopes: AdminScope[] = [
      "National Administrator",
      "Regional Administrator",
      "Local Church Administrator",
    ];
    const scope =
      scopes.find((candidate) => candidate === requestedScope) ??
      "National Administrator";
    const credential =
      role === "Member" ? demoCredentials.Member : demoCredentials[scope];

    if (
      parsed.data.email.toLowerCase() !== credential.email ||
      parsed.data.password !== credential.password
    ) {
      return { message: "These details do not match the selected demo account." };
    }

    const currentUser = getSupabaseConfig() ? await getSession() : null;
    if (currentUser?.authSource === "supabase") {
      const supabase = await createClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Could not end the Supabase session before demo sign-in:", error.name);
        return { message: "Unable to switch to demo sign-in. Please try again." };
      }
    }

    await createSession(
      role === "Member" ? createMemberSession() : createAdminSession(scope),
    );
    redirect("/dashboard");
  }

  if (!getSupabaseConfig()) {
    return { message: "Account sign-in is not configured. Contact an administrator." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return { message: "Email or password is incorrect." };
  }

  const user = await getSession();
  if (!user) {
    return { message: "Unable to load your account. Please try again." };
  }
  if (user.role === "Member" && user.memberStatus === "Pending") {
    redirect("/pending-approval");
  }
  if (user.role === "Member" && user.memberStatus === "Inactive") {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      console.error("Could not end inactive Supabase member session:", signOutError.name);
    }
    return { message: "This membership is inactive. Contact your church administrator." };
  }
  redirect("/dashboard");
}

export async function switchDemoRoleAction(role: Role, adminScope: AdminScope) {
  if (!demoAccountsEnabled) return;
  const scopes: AdminScope[] = [
    "National Administrator",
    "Regional Administrator",
    "Local Church Administrator",
  ];
  const safeScope = scopes.includes(adminScope)
    ? adminScope
    : "National Administrator";
  const currentUser = getSupabaseConfig() ? await getSession() : null;
  if (currentUser?.authSource === "supabase") {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Could not end the Supabase session before demo role switch:", error.name);
      throw new Error("Unable to switch to a demo account.");
    }
  }
  await createSession(
    role === "Member" ? createMemberSession() : createAdminSession(safeScope),
  );
}

export async function logoutAction() {
  const currentUser = getSupabaseConfig() ? await getSession() : null;
  if (currentUser?.authSource === "supabase") {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Supabase sign-out failed:", error.name);
      throw new Error("Unable to sign out. Please try again.");
    }
  }
  await destroySession();
  redirect("/login");
}

export async function requireSessionAction() {
  return getSession();
}
