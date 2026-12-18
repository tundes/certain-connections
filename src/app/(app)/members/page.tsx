import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData, canViewAdminRoute } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { MemberDirectory } from "@/features/members/member-directory";
import { listSupabaseMembers } from "@/lib/supabase/members";

export default async function MembersPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!canViewAdminRoute(user, "members")) redirect("/restricted");
  const members =
    user.authSource === "supabase"
      ? await listSupabaseMembers()
      : dataStore.listMembers();
  const scoped = getScopedData(user, {
    members,
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <MemberDirectory
      members={scoped.members}
      churches={scoped.churches}
      canApproveMembers={user.role === "Admin"}
      canCreateMember={user.authSource !== "supabase"}
    />
  );
}
