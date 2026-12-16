import Link from "next/link";
import { redirect } from "next/navigation";
import { dataStore } from "@/lib/data-store";
import { canViewAdminRoute, getScopedData } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { Icon } from "@/app/components/icons";

export default async function RegionsPage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!canViewAdminRoute(user, "regions")) redirect("/restricted");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  const regionIds = new Set(scoped.churches.map((church) => church.regionId));
  const regions = dataStore.listRegions().filter((region) => regionIds.has(region.id));

  return (
    <>
      <header className="page-header"><div><h1>Regional administration</h1><p>Deeper Life UK → Regions → Local Churches → Members</p></div></header>
      <div className="permission-banner"><Icon className="size-5" name="regions" /><div><strong>{user.adminScope}</strong><span>{user.adminScope === "National Administrator" ? "You can view all UK regions, churches and statistics." : "You can view only records assigned to your administration scope."}</span></div></div>
      <section className="regions-grid">
        {regions.map((region) => {
          const churches = scoped.churches.filter((church) => church.regionId === region.id);
          const members = scoped.members.filter((member) => member.regionId === region.id);
          return (
            <article className="region-card" key={region.id}>
              <div className="region-card-icon"><Icon className="size-5" name="regions" /></div>
              <h2>{region.name}</h2>
              {region.verification === "Pending Verification" && <span className="verification-badge">Pending Verification</span>}
              <div className="region-card-stats"><span><strong>{churches.length}</strong> Churches</span><span><strong>{members.length}</strong> Members</span></div>
              <Link className="button button-secondary button-full" href={`/regions/${region.id}`}>View Churches <Icon className="size-4" name="arrow" /></Link>
            </article>
          );
        })}
      </section>
    </>
  );
}
