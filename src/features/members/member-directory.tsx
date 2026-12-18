"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/app/components/icons";
import { ApproveMemberButton } from "@/features/members/approve-member-button";
import type { Church, Member } from "@/types";

export function MemberDirectory({
  members,
  churches,
  canApproveMembers,
  canCreateMember,
}: {
  members: Member[];
  churches: Church[];
  canApproveMembers: boolean;
  canCreateMember: boolean;
}) {
  const [query, setQuery] = useState("");
  const [churchId, setChurchId] = useState("All churches");
  const filtered = members.filter(
    (member) =>
      `${member.firstName} ${member.lastName}`.toLowerCase().includes(query.toLowerCase()) &&
      (churchId === "All churches" || member.churchId === churchId),
  );

  return (
    <>
      <header className="page-header">
        <div><h1>Member directory</h1><p>{members.length} member records in your current access scope.</p></div>
        {canCreateMember && <Link className="button button-primary" href="/members/new"><Icon className="size-[18px]" name="plus" /> Add member</Link>}
      </header>
      <section className="directory-tools">
        <label className="search-box"><Icon className="size-5" name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search members by name..." /></label>
        <select value={churchId} onChange={(event) => setChurchId(event.target.value)} aria-label="Filter by church">
          <option>All churches</option>
          {churches.map((church) => <option value={church.id} key={church.id}>{church.name}</option>)}
        </select>
      </section>
      <div className="results-meta"><span>Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? "member" : "members"}</span><span className="privacy-pill">Contact details hidden in directory</span></div>
      <section className="members-grid">
        {filtered.map((member) => (
          <article className="member-card" key={member.id}>
            <Link className="member-card-main" href={`/members/${member.id}`}>
              <div className="member-card-top"><span className="avatar avatar-md">{member.firstName[0]}{member.lastName[0]}</span><span className={`status status-${member.status.toLowerCase()}`}><i />{member.status}</span></div>
              <h2>{member.firstName} {member.lastName}</h2>
              <p className="member-id">{member.id}</p>
              <dl>
                <div><dt><Icon className="size-[17px]" name="churches" /></dt><dd>{member.church}</dd></div>
                <div><dt><Icon className="size-[17px]" name="location" /></dt><dd>{member.city}, {member.country}</dd></div>
              </dl>
              <div className="member-card-footer"><span>View record</span><Icon className="size-[17px]" name="arrow" /></div>
            </Link>
            {canApproveMembers && member.status === "Pending" && (
              <ApproveMemberButton memberId={member.id} />
            )}
          </article>
        ))}
      </section>
      {!filtered.length && <div className="empty-state"><Icon className="size-[30px]" name="search" /><h2>No members found</h2><p>Try a different name or church filter.</p></div>}
    </>
  );
}
