"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { updateTransferAction } from "@/app/actions/membership";
import { Icon } from "@/app/components/icons";
import type { SessionUser, Transfer, TransferStatus } from "@/types";

export function TransfersManagement({
  transfers,
  members,
  user,
}: {
  transfers: Transfer[];
  members: { id: string; firstName: string; lastName: string }[];
  user: SessionUser;
}) {
  const [filter, setFilter] = useState<TransferStatus | "All">("Pending");
  const [, startTransition] = useTransition();
  const visible = transfers.filter((transfer) => filter === "All" || transfer.status === filter);

  function update(transferId: string, status: TransferStatus) {
    startTransition(async () => {
      await updateTransferAction(transferId, status);
    });
  }

  return (
    <>
      <header className="page-header"><div><h1>Church transfers</h1><p>{user.role === "Admin" ? "Review and process member transfer requests within your access scope." : "Track your church transfer requests."}</p></div></header>
      <section className="transfer-summary">
        {(["Pending", "Approved", "Rejected", "Completed"] as TransferStatus[]).map((status) => (
          <button className={filter === status ? "active" : ""} key={status} onClick={() => setFilter(status)} type="button"><strong>{transfers.filter((transfer) => transfer.status === status).length}</strong><span>{status}</span></button>
        ))}
      </section>
      <div className="transfer-toolbar"><p>Showing <strong>{visible.length}</strong> {filter.toLowerCase()} requests</p><button className="text-button" onClick={() => setFilter("All")} type="button">View all transfers</button></div>
      <section className="transfers-list">
        {visible.map((transfer) => {
          const member = members.find((item) => item.id === transfer.memberId);
          if (!member) return null;
          return (
            <article className="transfer-card" key={transfer.id}>
              <div className="transfer-member"><span className="avatar avatar-md">{member.firstName[0]}{member.lastName[0]}</span><div><Link href={`/members/${member.id}`}>{member.firstName} {member.lastName}</Link><span>{member.id} · Requested {transfer.requestedAt}</span></div><span className={`transfer-status transfer-${transfer.status.toLowerCase()}`}>{transfer.status}</span></div>
              <div className="transfer-route"><div><span>Current church</span><strong>{transfer.fromChurch}</strong></div><span className="transfer-arrow"><Icon className="size-5" name="arrow" /></span><div><span>New church</span><strong>{transfer.toChurch}</strong></div></div>
              {transfer.reason && <p className="transfer-reason"><strong>Reason:</strong> {transfer.reason}</p>}
              {user.role === "Admin" && transfer.status === "Pending" && <div className="transfer-actions"><button className="button button-secondary reject-button" onClick={() => update(transfer.id, "Rejected")} type="button">Reject request</button><button className="button button-primary" onClick={() => update(transfer.id, "Approved")} type="button"><Icon className="size-[17px]" name="check" /> Approve request</button></div>}
              {user.role === "Admin" && transfer.status === "Approved" && <div className="transfer-actions"><button className="button button-primary" onClick={() => update(transfer.id, "Completed")} type="button">Mark transfer completed</button></div>}
            </article>
          );
        })}
        {!visible.length && <div className="empty-state"><Icon className="size-[30px]" name="transfer" /><h2>No {filter.toLowerCase()} transfers</h2><p>Transfer requests will appear here when available.</p></div>}
      </section>
    </>
  );
}
