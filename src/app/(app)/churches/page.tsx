import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { ChurchDirectory } from "@/features/churches/church-directory";

export default async function ChurchesPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <ChurchDirectory
      churches={scoped.churches}
      regions={dataStore.listRegions()}
      members={scoped.members}
      user={user}
    />
  );
}
