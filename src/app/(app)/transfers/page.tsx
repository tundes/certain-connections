import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { TransfersManagement } from "@/features/transfers/transfers-management";

export default async function TransfersPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <TransfersManagement
      transfers={scoped.transfers}
      members={scoped.members}
      user={user}
    />
  );
}
