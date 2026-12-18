import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/app/components/logo";
import { getSession } from "@/lib/session";

export default async function PendingApprovalPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "Member" || user.memberStatus === "Active") {
    redirect("/dashboard");
  }
  if (user.memberStatus === "Inactive") redirect("/account-inactive");

  return (
    <main className="registration-shell success-shell">
      <div className="registration-logo"><Logo /></div>
      <section className="success-card">
        <p className="eyebrow">Membership approval</p>
        <h1>Your registration is awaiting approval.</h1>
        <p>
          A church administrator must approve your membership before your account can access the member area.
        </p>
        <form action={logoutAction}>
          <button data-testid="pending-sign-out" className="button button-primary button-full" type="submit">Sign out</button>
        </form>
      </section>
    </main>
  );
}
