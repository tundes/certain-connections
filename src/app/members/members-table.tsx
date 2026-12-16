"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../components/icons";
import FamilyRelationships from "./family-relationships";
import {
  getUserScope,
  getMemberName,
  useChurchNetwork,
  type Member,
} from "./member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

function formatDate(value: string) {
  if (!value) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function MemberDetails({ member }: { member: Member }) {
  const fields = [
    { label: "Member ID", value: member.id },
    { label: "Full name", value: getMemberName(member) },
    { label: "Date of birth", value: formatDate(member.dateOfBirth) },
    { label: "Gender", value: member.gender },
    { label: "Marital status", value: member.maritalStatus },
    { label: "Address", value: member.address || "Not provided" },
    { label: "Email address", value: member.email },
    { label: "Telephone number", value: member.telephone },
    { label: "Work area", value: member.workArea },
    { label: "Work status", value: member.workStatus },
    { label: "Region", value: member.region },
    { label: "Local church", value: member.localChurch },
    {
      label: "Church Position",
      value: member.churchRoles.length
        ? member.churchRoles.join(", ")
        : "None listed",
    },
  ];

  return (
    <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      {fields.map((field) => (
        <div className="min-w-0" key={field.label}>
          <dt className="text-xs font-medium text-[#879189]">{field.label}</dt>
          <dd className="mt-1.5 break-words text-sm font-medium text-[#304137]">
            {field.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function MemberDialog({
  member,
  onClose,
}: {
  member: Member;
  onClose: () => void;
}) {
  const fullName = getMemberName(member);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291f]/50 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <section
        aria-labelledby="member-dialog-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-2xl bg-[#fbfcfa] shadow-[0_24px_80px_rgba(9,24,16,0.28)]"
        role="dialog"
        tabIndex={-1}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8ebe6] bg-[#fbfcfa]/95 px-5 py-4 backdrop-blur sm:px-7">
          <h2
            className="text-lg font-semibold tracking-[-0.025em] text-[#21372b]"
            id="member-dialog-title"
          >
            Member record
          </h2>
          <button
            aria-label="Close dialog"
            autoFocus
            className="flex size-9 items-center justify-center rounded-full text-[#718078] transition hover:bg-[#eff2ed] hover:text-[#304137] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60]"
            onClick={onClose}
            type="button"
          >
            <Icon className="size-[18px]" name="close" />
          </button>
        </div>
        <div className="p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#eaf2ec] text-[#3a705b]">
              <Icon className="size-6" name="members" />
            </span>
            <div>
              <p className="font-semibold text-[#25392e]">{fullName}</p>
              <p className="mt-1 text-xs text-[#879189]">{member.id}</p>
            </div>
          </div>
          <MemberDetails member={member} />
          <FamilyRelationships member={member} />
          <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#e8ebe6] pt-5 sm:flex-row sm:justify-end">
            <button
              className="h-10 rounded-xl px-4 text-sm font-medium text-[#65736c] transition hover:bg-[#eff2ed] hover:text-[#304137]"
              onClick={onClose}
              type="button"
            >
              Close
            </button>
            <Link
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white transition hover:bg-[#1f4533]"
              href={`/members/${member.id}/edit`}
            >
              <Icon className="size-4" name="edit" />
              Edit member
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function MembersTable() {
  const { members, regions, localChurches, currentUser } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [viewingMember, setViewingMember] = useState<Member | null>(null);

  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const activeRegionFilter = accessibleRegions.some(
    (region) => region.name === regionFilter,
  )
    ? regionFilter
    : "";
  const availableChurches = accessibleChurches.filter(
    (church) =>
      !activeRegionFilter ||
      accessibleRegions.find((region) => region.id === church.regionId)?.name ===
        activeRegionFilter,
  );
  const activeChurchFilter = availableChurches.some(
    (church) => church.name === churchFilter,
  )
    ? churchFilter
    : "";
  const filteredMembers = members.filter((member) => {
    const fullName = getMemberName(member).toLocaleLowerCase();
    const matchesName = fullName.includes(search.trim().toLocaleLowerCase());
    const matchesRegion =
      !activeRegionFilter || member.region === activeRegionFilter;
    const matchesChurch =
      !activeChurchFilter || member.localChurch === activeChurchFilter;
    return matchesName && matchesRegion && matchesChurch;
  });

  function clearFilters() {
    setSearch("");
    setRegionFilter("");
    setChurchFilter("");
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Directory
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Members
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            Find and manage member records across your network.
          </p>
        </div>
        <Link
          className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white shadow-[0_2px_5px_rgba(28,66,47,0.12)] transition hover:bg-[#1f4533] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60]"
          href="/members/new"
        >
          <Icon className="size-[17px]" name="plus" />
          Add Member
        </Link>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        Sample records only. Changes stay in memory and reset when you refresh.
      </div>

      <section
        aria-label="Member directory filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1.3fr)_minmax(160px,0.7fr)_minmax(190px,0.9fr)]">
          <label className="relative block">
            <span className="sr-only">Search members by name</span>
            <Icon
              className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#909a92]"
              name="search"
            />
            <input
              className={`${fieldClassName} pl-10`}
              id="member-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by member name"
              type="search"
              value={search}
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by region</span>
            <select
              className={fieldClassName}
              onChange={(event) => {
                setRegionFilter(event.target.value);
                setChurchFilter("");
              }}
              value={activeRegionFilter}
            >
              <option value="">All regions</option>
              {accessibleRegions.map((region) => (
                <option key={region.id}>{region.name}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Filter by local church</span>
            <select
              className={fieldClassName}
              onChange={(event) => setChurchFilter(event.target.value)}
              value={activeChurchFilter}
            >
              <option value="">All local churches</option>
              {availableChurches.map((church) => (
                <option key={church.id}>{church.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0ec] pt-3">
          <p aria-live="polite" className="text-xs text-[#7b877f]">
            Showing{" "}
            <span className="font-semibold text-[#43534a]">
              {filteredMembers.length}
            </span>{" "}
            of {members.length} members
          </p>
          {(search || regionFilter || churchFilter) && (
            <button
              className="text-xs font-medium text-[#3c7054] transition hover:text-[#234b37]"
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {filteredMembers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dce3db] bg-white px-5 py-14 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-[#edf3ed] text-[#567c61]">
            <Icon className="size-5" name="search" />
          </span>
          <h2 className="mt-4 text-sm font-semibold text-[#34463c]">
            No members found
          </h2>
          <p className="mt-1.5 text-sm text-[#879189]">
            Try a different name or clear the selected filters.
          </p>
          <button
            className="mt-4 text-sm font-medium text-[#3c7054] hover:text-[#234b37]"
            onClick={clearFilters}
            type="button"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)] xl:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1180px] border-collapse text-left">
                <thead className="bg-[#f7f8f5]">
                  <tr>
                    {[
                      "Member ID",
                      "Full name",
                      "Date of birth",
                      "Gender",
                      "Email",
                      "Telephone",
                      "Local church",
                      "Region",
                      "Action",
                    ].map((heading) => (
                      <th
                        className="whitespace-nowrap border-b border-[#e8ebe6] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#748078]"
                        key={heading}
                        scope="col"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0ec]">
                  {filteredMembers.map((member) => {
                    const fullName = getMemberName(member);

                    return (
                      <tr
                        className="transition-colors hover:bg-[#fafbf9]"
                        key={member.id}
                      >
                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-[#78847c]">
                          {member.id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-[#304137]">
                          {fullName}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {formatDate(member.dateOfBirth)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {member.gender}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {member.email}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {member.telephone}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {member.localChurch}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-[#68756d]">
                          {member.region}
                        </td>
                        <td className="px-4 py-4">
                          <button
                            aria-label={`View ${fullName}'s record`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#3d7054] transition hover:bg-[#edf3ed] hover:text-[#234b37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60]"
                            onClick={() => setViewingMember(member)}
                            type="button"
                          >
                            <Icon className="size-3.5" name="eye" />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 xl:hidden">
            {filteredMembers.map((member) => {
              const fullName = getMemberName(member);
              const fields = [
                { label: "Date of birth", value: formatDate(member.dateOfBirth) },
                { label: "Gender", value: member.gender },
                { label: "Email", value: member.email },
                { label: "Telephone", value: member.telephone },
                { label: "Local church", value: member.localChurch },
                { label: "Region", value: member.region },
              ];

              return (
                <article
                  className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
                  key={member.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#304137]">
                        {fullName}
                      </p>
                      <p className="mt-1 text-xs text-[#879189]">{member.id}</p>
                    </div>
                    <button
                      aria-label={`View ${fullName}'s record`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#3d7054] transition hover:bg-[#edf3ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60]"
                      onClick={() => setViewingMember(member)}
                      type="button"
                    >
                      <Icon className="size-3.5" name="eye" />
                      View
                    </button>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#edf0ec] pt-4">
                    {fields.map((field) => (
                      <div className="min-w-0" key={field.label}>
                        <dt className="text-[10px] font-medium uppercase tracking-wide text-[#929b94]">
                          {field.label}
                        </dt>
                        <dd className="mt-1 break-words text-xs text-[#536259]">
                          {field.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}

      <footer className="mt-7 border-t border-[#e6eae4] pt-5 text-xs text-[#929b94]">
        Church Network Administration
        <span className="mx-2 text-[#c2c9c3]">/</span>
        Member records are sample data and are not saved to a database.
      </footer>

      {viewingMember && (
        <MemberDialog
          member={viewingMember}
          onClose={() => setViewingMember(null)}
        />
      )}
    </main>
  );
}
