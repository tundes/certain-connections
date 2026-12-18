"use client";

import { useActionState } from "react";
import { approveMemberAction } from "@/app/actions/membership";

export function ApproveMemberButton({ memberId }: { memberId: string }) {
  const [state, formAction, pending] = useActionState(
    approveMemberAction.bind(null, memberId),
    {},
  );

  if (state.success) {
    return <p className="approval-result">Membership approved</p>;
  }

  return (
    <form action={formAction} className="member-approval">
      <button className="approve-member-button" type="submit" disabled={pending}>
        {pending ? "Approving..." : "Approve membership"}
      </button>
      {state.message && <p role="alert">{state.message}</p>}
    </form>
  );
}
