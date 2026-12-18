import Link from "next/link";
import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { Icon } from "@/app/components/icons";
import { listSupabaseMembers } from "@/lib/supabase/members";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  const members =
    user.authSource === "supabase"
      ? await listSupabaseMembers()
      : dataStore.listMembers();
  const scoped = getScopedData(user, {
    members,
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const member = scoped.members[0];
  const active = scoped.members.filter((item) => item.status === "Active").length;
  const pending = scoped.members.filter((item) => item.status === "Pending").length;
  const recent = [...scoped.members].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>{greeting}{user.role === "Member" && member ? `, ${member.firstName}` : ""}</h1>
          <p>{user.role === "Admin" ? "Here’s what’s happening across your assigned network today." : "Your private member area."}</p>
        </div>
      </header>
      <section className="welcome-banner">
        <div>
          <p className="eyebrow light">{user.role === "Admin" ? "Membership overview" : "My church community"}</p>
          <h2>{user.role === "Admin" ? "Building a connected church family." : member?.church}</h2>
          <p>{user.role === "Admin" ? "Manage member records and support local churches from one secure place." : "Your membership information is private and visible only to you and authorised administrators."}</p>
        </div>
        <div className="banner-symbol"><span>†</span></div>
      </section>
      {user.role === "Admin" ? (
        <section className="stats-grid">
          {[
            ["Total members", scoped.members.length, "Current scope", "blue", "members"],
            ["Active members", active, `${scoped.members.length ? Math.round((active / scoped.members.length) * 100) : 0}% of total`, "green", "check"],
            ["Pending members", pending, "Awaiting review", "gold", "plus"],
            ["Total churches", scoped.churches.length, "Assigned churches", "purple", "churches"],
          ].map(([label, value, detail, tone, icon]) => (
            <article className="stat-card" key={String(label)}>
              <div className={`stat-icon ${tone}`}><Icon className="size-5" name={icon as "members"} /></div>
              <div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
            </article>
          ))}
        </section>
      ) : null}
      <section className="dashboard-grid">
        <div className="content-card">
          <div className="card-header">
            <div><h2>{user.role === "Admin" ? "Recent registrations" : "My membership"}</h2><p>{user.role === "Admin" ? "Latest members in your scope" : "Your private record"}</p></div>
            {user.role === "Admin" && <Link className="text-button" href="/members">View all <Icon className="size-4" name="arrow" /></Link>}
          </div>
          <div className="recent-list">
            {(user.role === "Member" ? [member].filter(Boolean) : recent).map((item) => item && (
              <Link className="recent-member" href={user.role === "Member" ? "/profile" : `/members/${item.id}`} key={item.id}>
                <span className="avatar avatar-sm">{item.firstName[0]}{item.lastName[0]}</span>
                <span><strong>{item.firstName} {item.lastName}</strong><small>{item.church}</small></span>
                <span className={`status status-${item.status.toLowerCase()}`}><i />{item.status}</span>
                <Icon className="size-[18px]" name="arrow" />
              </Link>
            ))}
          </div>
        </div>
        <aside className="content-card quick-card">
          <div className="card-header"><div><h2>{user.role === "Admin" ? "Quick actions" : "What would you like to do?"}</h2><p>{user.role === "Admin" ? "Common tasks" : "Private member actions"}</p></div></div>
          {user.role === "Admin" ? (
            <>
              {user.authSource !== "supabase" && <Link href="/members/new"><span className="quick-icon"><Icon name="plus" /></span><span><strong>Add a new member</strong><small>Create a membership record</small></span><Icon className="size-[18px]" name="arrow" /></Link>}
              <Link href="/members"><span className="quick-icon"><Icon name="members" /></span><span><strong>View member directory</strong><small>Search and manage members</small></span><Icon className="size-[18px]" name="arrow" /></Link>
              <Link href="/churches"><span className="quick-icon"><Icon name="churches" /></span><span><strong>Browse churches</strong><small>View locations by region</small></span><Icon className="size-[18px]" name="arrow" /></Link>
            </>
          ) : (
            <>
              <Link href="/profile"><span className="quick-icon"><Icon name="profile" /></span><span><strong>View my profile</strong><small>Review your private record</small></span><Icon className="size-[18px]" name="arrow" /></Link>
              <Link href="/transfers"><span className="quick-icon"><Icon name="transfer" /></span><span><strong>My transfer requests</strong><small>Track your own requests</small></span><Icon className="size-[18px]" name="arrow" /></Link>
              <Link href="/churches"><span className="quick-icon"><Icon name="churches" /></span><span><strong>Browse churches</strong><small>View public church locations</small></span><Icon className="size-[18px]" name="arrow" /></Link>
            </>
          )}
        </aside>
      </section>
    </>
  );
}
