import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getSession } from "@/lib/session";

export default async function ProfilePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const memberId = user.role === "Member" ? user.memberId : undefined;
  if (!memberId) redirect("/members");
  const member = dataStore.getMember(memberId);
  if (!member) redirect("/restricted");
  redirect(`/members/${member.id}`);
}
