import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData, canViewAdminRoute } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { ReportsDashboard } from "@/features/reports/reports-dashboard";

export default async function ReportsPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!canViewAdminRoute(user, "reports")) redirect("/restricted");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <ReportsDashboard
      members={scoped.members}
      churches={scoped.churches}
      regions={dataStore.listRegions()}
      user={user}
    />
  );
}
