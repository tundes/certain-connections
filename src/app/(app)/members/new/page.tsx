import { dataStore } from "@/lib/data-store";
import { getSession } from "@/lib/session";
import { getScopedData } from "@/lib/permissions";
import { RegistrationForm } from "@/features/registration/registration-form";
import { redirect } from "next/navigation";

export default async function NewMemberPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "Admin") redirect("/restricted");
  if (user.authSource === "supabase") redirect("/members");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <RegistrationForm
      regions={dataStore.listRegions().filter((region) =>
        scoped.churches.some((church) => church.regionId === region.id),
      )}
      churches={scoped.churches}
      supabaseEnabled={false}
    />
  );
}
