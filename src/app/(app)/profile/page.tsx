import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getSession } from "@/lib/session";
import { MemberProfile } from "@/features/members/member-profile";
import { getSupabaseMemberByUserId } from "@/lib/supabase/members";

export default async function ProfilePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.authSource === "supabase") {
    if (user.role !== "Member") redirect("/members");
    const member = await getSupabaseMemberByUserId(user.id);
    if (!member) redirect("/restricted");
    return (
      <MemberProfile
        member={member}
        user={user}
        churches={dataStore.listChurches()}
        readOnly
      />
    );
  }
  const memberId = user.role === "Member" ? user.memberId : undefined;
  if (!memberId) redirect("/members");
  const member = dataStore.getMember(memberId);
  if (!member) redirect("/restricted");
  redirect(`/members/${member.id}`);
}
