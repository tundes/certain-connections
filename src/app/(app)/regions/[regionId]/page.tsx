import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { getScopedData, canViewAdminRoute } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { Icon } from "@/app/components/icons";

export default async function RegionDetailPage({ params }: { params: Promise<{ regionId: string }> }) {
  const { regionId } = await params;
  const user = await getSession();
  if (!user) redirect("/login");
  if (!canViewAdminRoute(user, "regions")) redirect("/restricted");
  const region = dataStore.listRegions().find((item) => item.id === regionId);
  if (!region) notFound();
  const scoped = getScopedData(user, { members: dataStore.listMembers(), churches: dataStore.listChurches(), transfers: dataStore.listTransfers() });
  if (!scoped.churches.some((church) => church.regionId === regionId)) redirect("/restricted");
  const churches = scoped.churches.filter((church) => church.regionId === regionId);
  const members = scoped.members.filter((member) => member.regionId === regionId);
  return (
    <section className="region-detail">
      <Link className="back-link" href="/regions"><Icon className="size-[18px]" name="arrow" /> Back to regions</Link>
      <div className="region-detail-header"><div><p className="eyebrow">Selected region</p><h2>{region.name}</h2><p>{churches.length} churches · {members.length} registered members · {members.filter((member) => member.status === "Active").length} active</p>{region.headquarters && <p className="region-headquarters">Regional Headquarters: {region.headquarters}</p>}</div></div>
      <div className="regional-church-list">
        {churches.map((church) => {
          const churchMembers = members.filter((member) => member.churchId === church.id);
          return (
            <article key={church.id}>
              <div className="regional-church-heading"><span><Icon className="size-5" name="churches" /></span><div><h3>{church.name}</h3><p>{church.location}</p></div><strong>{churchMembers.length} members</strong></div>
              {church.verification === "Pending Verification" && <span className="verification-badge regional-verification">Pending Verification</span>}
              <div className="regional-member-chips">{churchMembers.map((member) => <Link href={`/members/${member.id}`} key={member.id}><span className="avatar avatar-sm">{member.firstName[0]}{member.lastName[0]}</span><span>{member.firstName} {member.lastName}</span><span className={`status status-${member.status.toLowerCase()}`}>{member.status}</span></Link>)}</div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
