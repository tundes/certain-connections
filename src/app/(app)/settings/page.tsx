import { logoutAction } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Icon } from "@/app/components/icons";

export default async function SettingsPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const visibility =
    user.role === "Member"
      ? "Your own personal record only"
      : user.adminScope === "National Administrator"
        ? "All fictional UK membership records"
        : user.adminScope === "Regional Administrator"
          ? "Your assigned region records only"
          : "Your assigned church records only";
  return (
    <>
      <header className="page-header"><div><h1>Settings</h1><p>Review your current demo access and privacy information.</p></div></header>
      <section className="settings-grid"><article className="content-card settings-card"><div className="section-title"><span><Icon className="size-5" name="lock" /></span><div><h2>Privacy &amp; access</h2><p>Least-privilege demo permissions</p></div></div><dl><div><dt>Current access</dt><dd>{user.role === "Member" ? "Normal Member" : user.adminScope}</dd></div><div><dt>Data visibility</dt><dd>{visibility}</dd></div></dl><div className="security-callout"><strong>Prototype security notice</strong><p>This demonstration uses fictional data and server-enforced demo permissions. Replace the in-memory store and demo credentials with production authentication and database policies before real use.</p></div>      <form action={logoutAction}><button data-testid="settings-sign-out" className="button button-secondary" type="submit"><Icon className="size-[17px]" name="logout" /> Sign out</button></form></article></section>
    </>
  );
}
