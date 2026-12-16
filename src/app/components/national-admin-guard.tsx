"use client";

import Link from "next/link";
import { useChurchNetwork, type UserRole } from "../members/member-store";

export function NationalAdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = useChurchNetwork();

  if (currentUser.role === "National Administrator") {
    return children;
  }

  return (
    <section
      aria-labelledby="restricted-heading"
      className="mx-auto max-w-3xl px-4 py-10 sm:px-7 lg:px-10"
      role="status"
    >
      <div className="rounded-2xl border border-[#e1e7e1] bg-white p-6 shadow-sm sm:p-8">
        <h1
          className="text-xl font-semibold text-[#20382d]"
          id="restricted-heading"
        >
          Restricted section
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#65736c]">
          In this sample role preview, this section is available only to the
          National Administrator.
        </p>
        <Link
          className="mt-5 inline-flex rounded-xl bg-[#28543e] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e4433]"
          href="/"
        >
          Return to dashboard
        </Link>
      </div>
    </section>
  );
}

export function RoleAccessGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly UserRole[];
  children: React.ReactNode;
}) {
  const { currentUser } = useChurchNetwork();

  if (allowedRoles.includes(currentUser.role)) {
    return children;
  }

  return (
    <section
      aria-labelledby="restricted-heading"
      className="mx-auto max-w-3xl px-4 py-10 sm:px-7 lg:px-10"
      role="status"
    >
      <div className="rounded-2xl border border-[#e1e7e1] bg-white p-6 shadow-sm sm:p-8">
        <h1
          className="text-xl font-semibold text-[#20382d]"
          id="restricted-heading"
        >
          Restricted section
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#65736c]">
          This section is not available for the selected preview user.
        </p>
        <Link
          className="mt-5 inline-flex rounded-xl bg-[#28543e] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e4433]"
          href="/"
        >
          Return to dashboard
        </Link>
      </div>
    </section>
  );
}
