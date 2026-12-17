import "server-only";

import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import {
  canManageFeatureLocation,
  canViewAdminRoute,
  getScopedData,
} from "@/lib/permissions";
import { getSession } from "@/lib/session";
import type { AdminFeatureKind } from "@/types";

export async function getAdminFeatureContext() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!canViewAdminRoute(user, "events")) redirect("/restricted");

  const regions = dataStore.listRegions();
  const churches = getScopedData(user, {
    members: [],
    churches: dataStore.listChurches(),
    transfers: [],
  }).churches;
  const visibleRegionIds = new Set(churches.map((church) => church.regionId));

  return {
    user,
    regions: regions.filter((region) => visibleRegionIds.has(region.id)),
    churches,
    canSeeRecord: (record: { regionId: string; churchId: string }) =>
      canManageFeatureLocation(
        user,
        record.regionId,
        record.churchId,
        regions,
        dataStore.listChurches(),
      ),
  };
}

export function getStatusOptions(kind: AdminFeatureKind) {
  if (kind === "events") return ["Upcoming", "Completed", "Cancelled"] as const;
  if (kind === "newcomers") {
    return [
      "First-time Visitor",
      "Follow-up Required",
      "Contact Made",
      "Attending Regularly",
      "Interested in Membership",
      "Membership Process",
    ] as const;
  }
  if (kind === "follow-ups") return ["Scheduled", "Completed", "Cancelled"] as const;
  return [];
}

