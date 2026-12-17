"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { canManageFeatureLocation } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import {
  createEventSchema,
  createFollowUpSchema,
  createNewcomerSchema,
  createOutreachSchema,
  updateAdminFeatureStatusSchema,
} from "@/lib/validation";
import type { AdminFeatureKind, AdminFeatureStatus } from "@/types";

async function requireAdmin() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "Admin") redirect("/restricted");
  return user;
}

function formValues(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function assertLocationAccess(user: Awaited<ReturnType<typeof requireAdmin>>, regionId: string, churchId: string) {
  if (
    !canManageFeatureLocation(
      user,
      regionId,
      churchId,
      dataStore.listRegions(),
      dataStore.listChurches(),
    )
  ) {
    throw new Error("You do not have access to that region or church.");
  }
}

function revalidateFeaturePages() {
  for (const path of ["/events", "/newcomers", "/follow-ups", "/outreach", "/dashboard"]) {
    revalidatePath(path);
  }
}

export async function createEventAction(formData: FormData) {
  const user = await requireAdmin();
  const result = createEventSchema.safeParse(formValues(formData));
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Invalid event details.");
  assertLocationAccess(user, result.data.regionId, result.data.churchId);
  dataStore.addEvent({
    id: `EV-${randomUUID()}`,
    ...result.data,
    status: "Upcoming",
  });
  revalidateFeaturePages();
}

export async function createNewcomerAction(formData: FormData) {
  const user = await requireAdmin();
  const result = createNewcomerSchema.safeParse(formValues(formData));
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Invalid newcomer details.");
  assertLocationAccess(user, result.data.regionId, result.data.churchId);
  dataStore.addNewcomer({ id: `NC-${randomUUID()}`, ...result.data });
  revalidateFeaturePages();
}

export async function createFollowUpAction(formData: FormData) {
  const user = await requireAdmin();
  const result = createFollowUpSchema.safeParse(formValues(formData));
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Invalid follow-up details.");
  assertLocationAccess(user, result.data.regionId, result.data.churchId);
  dataStore.addFollowUp({
    id: `FU-${randomUUID()}`,
    ...result.data,
    status: "Scheduled",
  });
  revalidateFeaturePages();
}

export async function createOutreachAction(formData: FormData) {
  const user = await requireAdmin();
  const result = createOutreachSchema.safeParse(formValues(formData));
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? "Invalid outreach details.");
  assertLocationAccess(user, result.data.regionId, result.data.churchId);
  dataStore.addOutreach({ id: `OA-${randomUUID()}`, ...result.data });
  revalidateFeaturePages();
}

const validStatuses: Record<AdminFeatureKind, AdminFeatureStatus[]> = {
  events: ["Upcoming", "Completed", "Cancelled"],
  newcomers: [
    "First-time Visitor",
    "Follow-up Required",
    "Contact Made",
    "Attending Regularly",
    "Interested in Membership",
    "Membership Process",
  ],
  "follow-ups": ["Scheduled", "Completed", "Cancelled"],
  outreach: [],
};

export async function updateAdminFeatureStatusAction(formData: FormData) {
  const user = await requireAdmin();
  const result = updateAdminFeatureStatusSchema.safeParse(formValues(formData));
  if (!result.success) throw new Error("Invalid status update.");
  const kind = result.data.kind;
  const status = validStatuses[kind].find((item) => item === result.data.status);
  const record = dataStore.getAdminFeature(kind, result.data.id);
  if (!status || !record) throw new Error("That status update is not available.");
  assertLocationAccess(user, record.regionId, record.churchId);
  dataStore.updateAdminFeatureStatus(kind, record.id, status);
  revalidateFeaturePages();
}
