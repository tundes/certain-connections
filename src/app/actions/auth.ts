"use server";

import { redirect } from "next/navigation";
import { demoAccountsEnabled, demoCredentials } from "@/lib/demo-auth";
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
  if (!demoAccountsEnabled) {
    return { message: "Demo accounts are disabled." };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid login details." };
  }

  const role = formData.get("role") === "Member" ? "Member" : "Admin";
  const scope =
    (String(formData.get("adminScope") ?? "") as AdminScope) ||
    "National Administrator";
  const credential =
    role === "Member" ? demoCredentials.Member : demoCredentials[scope];

  if (
    parsed.data.email.toLowerCase() !== credential.email ||
    parsed.data.password !== credential.password
  ) {
    return { message: "These details do not match the selected demo account." };
  }

  await createSession(
    role === "Member" ? createMemberSession() : createAdminSession(scope),
  );
  redirect("/dashboard");
}

export async function switchDemoRoleAction(role: Role, adminScope: AdminScope) {
  if (!demoAccountsEnabled) return;
  await createSession(
    role === "Member" ? createMemberSession() : createAdminSession(adminScope),
  );
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function requireSessionAction() {
  return getSession();
}
