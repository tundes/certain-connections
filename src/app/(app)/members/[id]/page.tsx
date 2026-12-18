import { notFound, redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData, canViewMember } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { MemberProfile } from "@/features/members/member-profile";
import { getSupabaseMemberById } from "@/lib/supabase/members";

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSession();
  if (!user) redirect("/login");
  const member =
    user.authSource === "supabase"
      ? await getSupabaseMemberById(id)
      : dataStore.getMember(id);
  if (!member) notFound();
  if (!canViewMember(user, member)) redirect("/restricted");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  return (
    <MemberProfile
      member={member}
      user={user}
      churches={scoped.churches}
      readOnly={user.authSource === "supabase"}
    />
  );
}
