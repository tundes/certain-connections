import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/app/components/logo";
import { getSession } from "@/lib/session";

export default async function AccountInactivePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "Member" || user.memberStatus !== "Inactive") {
    redirect("/dashboard");
  }

  return (
    <main className="registration-shell success-shell">
      <div className="registration-logo"><Logo /></div>
      <section className="success-card">
        <p className="eyebrow">Membership access</p>
        <h1>Your membership is inactive.</h1>
        <p>Contact your church administrator if you believe this is a mistake.</p>
        <form action={logoutAction}>
          <button data-testid="inactive-sign-out" className="button button-primary button-full" type="submit">Sign out</button>
        </form>
      </section>
    </main>
  );
}
