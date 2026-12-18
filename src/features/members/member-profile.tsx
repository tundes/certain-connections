"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestTransferAction, updateMemberAction } from "@/app/actions/membership";
import { Icon } from "@/app/components/icons";
import type { Church, Member, SessionUser } from "@/types";

export function MemberProfile({
  member,
  user,
  churches,
  readOnly = false,
}: {
  member: Member;
  user: SessionUser;
  churches: Church[];
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [updateState, updateAction, updating] = useActionState(
    async (
      _state: { message?: string; success?: boolean },
      formData: FormData,
    ): Promise<{ message?: string; success?: boolean }> =>
      updateMemberAction(member.id, formData),
    {},
  );
  const [transferState, transferAction, requesting] = useActionState(
    async (
      _state: { message?: string; success?: boolean },
      formData: FormData,
    ): Promise<{ message?: string; success?: boolean }> =>
      requestTransferAction(member.id, formData),
    {},
  );

  return (
    <>
      <Link className="back-link" href={user.role === "Admin" ? "/members" : "/dashboard"}><Icon className="size-[18px]" name="arrow" /> {user.role === "Admin" ? "Back to members" : "Back to dashboard"}</Link>
      <section className="profile-hero">
        <div className="profile-identity">
          <span className="avatar avatar-lg">{member.firstName[0]}{member.lastName[0]}</span>
          <div>
            <div className="profile-name-line"><h1>{member.firstName} {member.lastName}</h1><span className={`status status-${member.status.toLowerCase()}`}><i />{member.status}</span></div>
            <p>{member.id} · Member since {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${member.joined}T12:00:00`))}</p>
          </div>
        </div>
        {!editing && !readOnly && (
          <div className="profile-actions">
            <button className="button button-secondary" onClick={() => setTransferOpen(true)} type="button"><Icon className="size-[17px]" name="transfer" /> Request Church Transfer</button>
            <button className="button button-secondary" onClick={() => setEditing(true)} type="button"><Icon className="size-[17px]" name="edit" /> Edit profile</button>
          </div>
        )}
      </section>

      <form action={updateAction} className="profile-grid">
        <section className="content-card profile-section">
          <div className="section-title"><span><Icon className="size-5" name="profile" /></span><div><h2>Personal information</h2><p>Member identity and status</p></div></div>
          <div className="detail-grid">
            <label className="profile-field"><span>First name</span>{editing ? <input name="firstName" defaultValue={member.firstName} /> : <strong>{member.firstName}</strong>}</label>
            <label className="profile-field"><span>Last name</span>{editing ? <input name="lastName" defaultValue={member.lastName} /> : <strong>{member.lastName}</strong>}</label>
            <label className="profile-field"><span>Membership ID</span><strong>{member.id}</strong></label>
            {user.role === "Admin" && !readOnly ? (
              <label className="profile-field"><span>Membership status</span>{editing ? <select name="status" defaultValue={member.status}><option>Active</option><option>Pending</option><option>Inactive</option></select> : <strong>{member.status}</strong>}</label>
            ) : null}
          </div>
        </section>
        <section className="content-card profile-section">
          <div className="section-title"><span><Icon className="size-5" name="mail" /></span><div><h2>Contact details</h2><p>Visible to authorised administrators</p></div></div>
          <div className="detail-grid">
            <label className="profile-field"><span>Email address</span>{editing ? <input name="email" type="email" defaultValue={member.email} /> : <strong>{member.email}</strong>}</label>
            <label className="profile-field"><span>Phone number</span>{editing ? <input name="phone" type="tel" defaultValue={member.phone} /> : <strong>{member.phone}</strong>}</label>
          </div>
        </section>
        <section className="content-card profile-section">
          <div className="section-title"><span><Icon className="size-5" name="location" /></span><div><h2>Location</h2><p>Current UK address area</p></div></div>
          <div className="detail-grid">
            <label className="profile-field"><span>City</span>{editing ? <input name="city" defaultValue={member.city} /> : <strong>{member.city}</strong>}</label>
            <label className="profile-field"><span>Postcode</span>{editing ? <input name="postcode" defaultValue={member.postcode} /> : <strong>{member.postcode}</strong>}</label>
            <label className="profile-field"><span>Country</span>{editing ? <select name="country" defaultValue={member.country}><option>England</option><option>Scotland</option><option>Wales</option><option>Northern Ireland</option></select> : <strong>{member.country}</strong>}</label>
          </div>
        </section>
        <section className="content-card profile-section church-assignment">
          <div className="section-title"><span><Icon className="size-5" name="churches" /></span><div><h2>Assigned church</h2><p>Member’s local congregation</p></div></div>
          {editing && user.role === "Admin" && !readOnly ? (
            <select name="churchId" defaultValue={member.churchId}>{churches.map((church) => <option value={church.id} key={church.id}>{church.name}</option>)}</select>
          ) : (
            <div className="assigned-church"><div className="church-mini"><Icon className="size-5" name="churches" /></div><div><strong>{member.church}</strong><span>{member.region}</span></div></div>
          )}
        </section>
        {member.transferHistory.length > 0 && (
          <section className="content-card profile-section profile-history">
            <div className="section-title"><span><Icon className="size-5" name="transfer" /></span><div><h2>Church transfer history</h2><p>Previous approved membership moves</p></div></div>
            {member.transferHistory.map((item, index) => <div className="history-row" key={`${item.date}-${index}`}><span>{item.date}</span><strong>{item.fromChurch} <Icon className="size-[14px]" name="arrow" /> {item.toChurch}</strong></div>)}
          </section>
        )}
        {editing && (
          <div className="profile-actions" style={{ gridColumn: "1 / -1" }}>
            <button className="button button-ghost" onClick={() => setEditing(false)} type="button">Cancel</button>
            <button className="button button-primary" type="submit" disabled={updating}>Save changes</button>
          </div>
        )}
        {updateState.message && <p role="alert" className="field small">{updateState.message}</p>}
      </form>

      {transferOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transfer-title">
            {transferState.success ? (
              <div className="transfer-success"><div className="success-icon"><Icon className="size-[30px]" name="check" /></div><h2 id="transfer-title">Transfer Request Submitted Successfully</h2><p>An authorised administrator will review the request.</p><button className="button button-primary button-full" onClick={() => setTransferOpen(false)} type="button">Done</button></div>
            ) : (
              <form action={transferAction}>
                <div className="modal-heading"><div><p className="eyebrow">Church transfer</p><h2 id="transfer-title">Request a new church</h2></div><button className="close-modal" onClick={() => setTransferOpen(false)} type="button" aria-label="Close transfer form">×</button></div>
                <div className="transfer-form">
                  <label className="field"><span>Current church</span><input value={member.church} disabled /></label>
                  <label className="field"><span>New church <b>*</b></span><select name="toChurchId" defaultValue="" required><option value="" disabled>Select a church</option>{churches.filter((church) => church.id !== member.churchId).map((church) => <option value={church.id} key={church.id}>{church.name}</option>)}</select></label>
                  <label className="field"><span>Reason for transfer (optional)</span><textarea name="reason" maxLength={500} placeholder="Tell the administrator why you are moving..." /></label>
                  {transferState.message && <p role="alert" className="field small">{transferState.message}</p>}
                  <div className="modal-actions"><button className="button button-ghost" onClick={() => setTransferOpen(false)} type="button">Cancel</button><button className="button button-primary" type="submit" disabled={requesting}>Submit request</button></div>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
