"use client";

import { useActionState, useState } from "react";
import { saveChurchAction } from "@/app/actions/churches";
import { Icon } from "@/app/components/icons";
import type { Church, Region, SessionUser } from "@/types";

export function ChurchDirectory({
  churches,
  regions,
  members,
  user,
}: {
  churches: Church[];
  regions: Region[];
  members: { id: string; firstName: string; lastName: string; churchId: string; status: string }[];
  user: SessionUser;
}) {
  const [query, setQuery] = useState("");
  const [regionId, setRegionId] = useState("All regions");
  const [editor, setEditor] = useState<Church | null>(null);
  const [state, action, pending] = useActionState(
    async (
      _state: { message?: string; success?: boolean },
      formData: FormData,
    ): Promise<{ message?: string; success?: boolean }> =>
      saveChurchAction(formData),
    {},
  );
  const filtered = churches.filter(
    (church) =>
      church.name.toLowerCase().includes(query.toLowerCase()) &&
      (regionId === "All regions" || church.regionId === regionId),
  );
  const canManage = user.role === "Admin" && user.adminScope === "National Administrator";
  const canViewVerification = user.role === "Admin";

  function openNew() {
    const region = regions[0];
    if (!region) return;
    setEditor({
      id: `CH-CUSTOM-${Date.now()}`,
      name: "Deeper Life Bible Church ",
      location: "",
      regionId: region.id,
      region: region.name,
      verification: "Pending Verification",
    });
  }

  return (
    <>
      <header className="page-header">
        <div><h1>Church directory</h1><p>Working UK directory based on available church information.</p></div>
        {canManage && <button className="button button-primary" onClick={openNew} type="button"><Icon className="size-[17px]" name="plus" /> Add church</button>}
      </header>
      <section className="church-summary">
        <div><span><Icon className="size-5" name="churches" /></span><div><strong>{churches.length}</strong><small>Local churches</small></div></div>
        <div><span><Icon className="size-5" name="location" /></span><div><strong>{new Set(churches.map((church) => church.regionId)).size}</strong><small>UK regions</small></div></div>
        <p>{canViewVerification ? "Select a church to view its location and verification status." : "Browse church locations across the UK."}</p>
      </section>
      <section className="directory-tools church-directory-tools">
        <label className="search-box"><Icon className="size-5" name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search church locations..." /></label>
        <select value={regionId} onChange={(event) => setRegionId(event.target.value)} aria-label="Filter churches by region">
          <option>All regions</option>
          {regions.filter((region) => churches.some((church) => church.regionId === region.id)).map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}
        </select>
      </section>
      {regions.filter((region) => filtered.some((church) => church.regionId === region.id)).map((region) => (
        <section className="region-section" key={region.id}>
          <div className="region-heading"><h2>{region.name}</h2><span>{filtered.filter((church) => church.regionId === region.id).length} churches</span>{canViewVerification && region.verification === "Pending Verification" && <span className="verification-badge">Pending Verification</span>}</div>
          <div className="church-grid">
            {filtered.filter((church) => church.regionId === region.id).map((church) => {
              const count = members.filter((member) => member.churchId === church.id).length;
              return (
                <article className="church-card" key={church.id}>
                  <div className="church-card-icon"><Icon className="size-5" name="churches" /></div>
                  <div className="church-card-content">
                    <span className="region-label">{church.region}</span><h3>{church.name}</h3>
                    <p><Icon className="size-[15px]" name="location" /> {church.location}</p>
                    {user.role === "Admin" ? <div><strong>{count}</strong><span>registered {count === 1 ? "member" : "members"}</span></div> : <div className="public-church-label">Public church location</div>}
                    {canViewVerification && church.verification === "Pending Verification" && <span className="verification-badge">Pending Verification</span>}
                    {canManage && <button className="text-button" onClick={() => setEditor(church)} type="button"><Icon className="size-4" name="edit" /> Edit</button>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {!filtered.length && <div className="empty-state"><Icon className="size-[30px]" name="search" /><h2>No churches found</h2><p>Try a different search or region filter.</p></div>}
      {editor && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="church-editor-title">
            <form action={action}>
              <div className="modal-heading"><div><p className="eyebrow">Church administration</p><h2 id="church-editor-title">{churches.some((church) => church.id === editor.id) ? "Edit church" : "Add church"}</h2></div><button className="close-modal" onClick={() => setEditor(null)} type="button" aria-label="Close church editor">×</button></div>
              <div className="transfer-form">
                <input type="hidden" name="id" value={editor.id} />
                <label className="field"><span>Church location <b>*</b></span><input name="location" value={editor.location} onChange={(event) => setEditor({ ...editor, location: event.target.value })} required /></label>
                <label className="field"><span>Assigned region</span><select name="regionId" value={editor.regionId} onChange={(event) => setEditor({ ...editor, regionId: event.target.value })}>{regions.map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}</select></label>
                <label className="field"><span>Verification status</span><select name="verification" value={editor.verification} onChange={(event) => setEditor({ ...editor, verification: event.target.value as "Verified" | "Pending Verification" })}><option>Verified</option><option>Pending Verification</option></select></label>
                {state.message && <p role="alert" className="field small">{state.message}</p>}
                {state.success && <p className="field small">Church saved.</p>}
                <div className="modal-actions"><button className="button button-ghost" onClick={() => setEditor(null)} type="button">Cancel</button><button className="button button-primary" type="submit" disabled={pending}>Save church</button></div>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
