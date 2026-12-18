import { redirect } from "next/navigation";
import { AppShell } from "@/app/components/app-shell";
import { getSession } from "@/lib/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role === "Member" && user.memberStatus === "Pending") {
    redirect("/pending-approval");
  }
  if (user.role === "Member" && user.memberStatus === "Inactive") {
    redirect("/account-inactive");
  }
  return <AppShell user={user}>{children}</AppShell>;
}
