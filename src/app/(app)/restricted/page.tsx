import Link from "next/link";
import { Icon } from "@/app/components/icons";

export default function RestrictedPage() {
  return (
    <section className="restricted-card">
      <div className="restricted-icon"><Icon className="size-[30px]" name="lock" /></div>
      <p className="eyebrow">Private membership data</p>
      <h1>Access Restricted</h1>
      <p>You do not have permission to view this information.</p>
      <Link className="button button-primary" href="/dashboard">Return to Dashboard</Link>
    </section>
  );
}
