"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { dataStore } from "@/lib/data-store";
import { canManageChurches } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import type { VerificationStatus } from "@/types";

const churchSchema = z.object({
  id: z.string().min(1),
  location: z.string().trim().min(1, "Enter a church location").max(100),
  regionId: z.string().min(1),
  verification: z.enum(["Verified", "Pending Verification"]),
});

export async function saveChurchAction(formData: FormData) {
  const user = await getSession();
  if (!user || !canManageChurches(user)) {
    return { message: "You do not have permission to manage church records." };
  }
  const parsed = churchSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    location: String(formData.get("location") ?? ""),
    regionId: String(formData.get("regionId") ?? ""),
    verification: String(formData.get("verification") ?? "") as VerificationStatus,
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid church details." };
  }

  const region = dataStore.listRegions().find((item) => item.id === parsed.data.regionId);
  if (!region) return { message: "The selected region is invalid." };

  const duplicate = dataStore
    .listChurches()
    .find(
      (church) =>
        church.id !== parsed.data.id &&
        church.location.trim().toLowerCase() === parsed.data.location.toLowerCase(),
    );
  if (duplicate) return { message: "A church with this location already exists." };

  const existing = dataStore.getChurch(parsed.data.id);
  const church = {
    id: parsed.data.id,
    name: `Deeper Life Bible Church ${parsed.data.location}`,
    location: parsed.data.location,
    regionId: region.id,
    region: region.name,
    verification: parsed.data.verification,
  };
  if (existing) dataStore.updateChurch(existing.id, church);
  else dataStore.addChurch(church);
  revalidatePath("/", "layout");
  return { success: true };
}
