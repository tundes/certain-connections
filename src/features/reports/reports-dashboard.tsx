"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/app/components/icons";
import type { Church, Member, Region, SessionUser } from "@/types";

export function ReportsDashboard({
  members,
  churches,
  regions,
  user,
}: {
  members: Member[];
  churches: Church[];
  regions: Region[];
  user: SessionUser;
}) {
  const [regionId, setRegionId] = useState("All regions");
  const [churchId, setChurchId] = useState("All churches");
  const [dateRange, setDateRange] = useState("All time");
  const availableChurches = churches.filter((church) => regionId === "All regions" || church.regionId === regionId);
  const latestDate = members.reduce((latest, member) => member.joined > latest ? member.joined : latest, "");
  const cutoff = useMemo(() => {
    const latest = latestDate ? new Date(`${latestDate}T12:00:00`) : new Date();
    if (dateRange === "Last 3 months") latest.setMonth(latest.getMonth() - 2, 1);
    if (dateRange === "Last 6 months") latest.setMonth(latest.getMonth() - 5, 1);
    return latest;
  }, [dateRange, latestDate]);
  const filtered = members.filter((member) =>
    (regionId === "All regions" || member.regionId === regionId) &&
    (churchId === "All churches" || member.churchId === churchId) &&
    (dateRange === "All time" || new Date(`${member.joined}T12:00:00`) >= cutoff),
  );
  const active = filtered.filter((member) => member.status === "Active").length;
  const pending = filtered.filter((member) => member.status === "Pending").length;
  const inactive = filtered.filter((member) => member.status === "Inactive").length;
  const latestMonth = latestDate.slice(0, 7);
  const newThisMonth = filtered.filter((member) => member.joined.startsWith(latestMonth)).length;
  const regionCounts = regions.map((region) => ({
    name: region.name,
    count: filtered.filter((member) => member.regionId === region.id).length,
  })).filter((item) => filtered.length === 0 || item.count > 0);
  const maxRegion = Math.max(...regionCounts.map((item) => item.count), 1);
  const total = Math.max(filtered.length, 1);
  const activeAngle = (active / total) * 360;
  const pendingAngle = activeAngle + (pending / total) * 360;
  const csvParams = new URLSearchParams();
  if (regionId !== "All regions") csvParams.set("regionId", regionId);
  if (churchId !== "All churches") csvParams.set("churchId", churchId);

  return (
    <>
      <header className="page-header"><div><h1>Analytics &amp; reporting</h1><p>{user.adminScope} · Statistics reflect your current access permissions.</p></div><a className="button button-primary" href={`/api/reports/csv?${csvParams.toString()}`}><Icon className="size-[17px]" name="download" /> Download CSV</a></header>
      <section className="report-filters">
        <label className="field"><span>Region</span><select value={regionId} onChange={(event) => { setRegionId(event.target.value); setChurchId("All churches"); }}><option>All regions</option>{regions.filter((region) => churches.some((church) => church.regionId === region.id)).map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}</select></label>
        <label className="field"><span>Church</span><select value={churchId} onChange={(event) => setChurchId(event.target.value)}><option>All churches</option>{availableChurches.map((church) => <option value={church.id} key={church.id}>{church.name}</option>)}</select></label>
        <label className="field"><span>Date range</span><select value={dateRange} onChange={(event) => setDateRange(event.target.value)}><option>All time</option><option>Last 3 months</option><option>Last 6 months</option></select></label>
      </section>
      <section className="stats-grid report-stats">
        {[
          ["Total registered members", filtered.length, "members", "blue"],
          ["Active members", active, "check", "green"],
          ["New members this month", newThisMonth, "plus", "gold"],
          ["Total churches", churchId === "All churches" ? availableChurches.length : 1, "churches", "purple"],
        ].map(([label, value, icon, tone]) => (
          <article className="stat-card" key={String(label)}><div className={`stat-icon ${tone}`}><Icon className="size-5" name={icon as "members"} /></div><div><span>{label}</span><strong>{value}</strong><small>Current filtered view</small></div></article>
        ))}
      </section>
      <section className="charts-grid">
        <article className="content-card chart-card growth-chart"><div className="card-header"><div><h2>Membership growth over time</h2><p>Cumulative registrations</p></div></div>{filtered.length ? <div className="line-chart"><svg viewBox="0 0 400 170" role="img" aria-label="Membership growth line chart"><path d="M20 30H380M20 68H380M20 106H380M20 145H380" className="chart-grid-line" /><polyline points={filtered.map((member, index) => `${20 + (index / Math.max(filtered.length - 1, 1)) * 360},${145 - ((index + 1) / filtered.length) * 115}`).join(" ")} className="chart-line" /></svg></div> : <div className="chart-empty"><Icon className="size-5" name="reports" /><span>No data for these filters</span></div>}</article>
        <article className="content-card chart-card"><div className="card-header"><div><h2>Members by region</h2><p>Registered members in your scope</p></div></div><div className="bar-chart">{regionCounts.map((item) => <div className="bar-row" key={item.name}><span>{item.name}</span><div><i style={{ width: `${(item.count / maxRegion) * 100}%` }} /></div><strong>{item.count}</strong></div>)}</div></article>
        <article className="content-card chart-card"><div className="card-header"><div><h2>Membership status</h2><p>Current record status</p></div></div><div className="donut-layout"><div className="donut-chart" style={{ background: `conic-gradient(#2d8260 0 ${activeAngle}deg, #d5a547 ${activeAngle}deg ${pendingAngle}deg, #a8b1ba ${pendingAngle}deg 360deg)` }}><div><strong>{filtered.length}</strong><span>Total</span></div></div><div className="chart-legend"><div><i className="legend-active" /><span>Active</span><strong>{active}</strong></div><div><i className="legend-pending" /><span>Pending</span><strong>{pending}</strong></div><div><i /><span>Inactive</span><strong>{inactive}</strong></div></div></div></article>
      </section>
    </>
  );
}
