"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../components/icons";
import {
  getMemberName,
  getUserScope,
  useChurchNetwork,
} from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

export default function RegionsDirectory() {
  const { regions, members, localChurches, currentUser } = useChurchNetwork();
  function getOverseerName(overseerMemberId: string | null) {
    const overseer = members.find(
      (member) =>
        member.id === overseerMemberId &&
        member.churchRoles.includes("Regional Overseer"),
    );
    return overseer ? getMemberName(overseer) : "No Regional Overseer assigned";
  }
  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const canManageStructure = currentUser.role === "National Administrator";
  const [search, setSearch] = useState("");
  const [churchFilter, setChurchFilter] = useState("");

  const churchCounts = new Map<string, number>();
  for (const church of accessibleChurches) {
    churchCounts.set(
      church.regionId,
      (churchCounts.get(church.regionId) ?? 0) + 1,
    );
  }

  const filteredRegions = accessibleRegions.filter((region) => {
    const matchesSearch =
      `${region.name} ${getOverseerName(region.overseerMemberId)}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase());
    const count = churchCounts.get(region.id) ?? 0;
    const matchesChurchFilter =
      !churchFilter ||
      (churchFilter === "with-churches" ? count > 0 : count === 0);
    return matchesSearch && matchesChurchFilter;
  });

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Structure
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Regions
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            {canManageStructure
              ? "Manage regional overseers and see the churches in each region."
              : `View your assigned region and its local churches.`}
          </p>
        </div>
        {canManageStructure && (
          <Link
            className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white transition hover:bg-[#1f4533]"
            href="/regions/new"
          >
            <Icon className="size-[17px]" name="plus" />
            Add Region
          </Link>
        )}
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        Sample data only. Changes stay in memory and reset when you refresh.
      </div>

      <section
        aria-label="Region directory filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_minmax(180px,0.55fr)]">
          <label className="relative block">
            <span className="sr-only">Search regions or overseers</span>
            <Icon
              className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#909a92]"
              name="search"
            />
            <input
              className={`${fieldClassName} pl-10`}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search regions or overseers"
              type="search"
              value={search}
            />
          </label>
          <label className="block">
            <span className="sr-only">Filter regions by church count</span>
            <select
              className={fieldClassName}
              onChange={(event) => setChurchFilter(event.target.value)}
              value={churchFilter}
            >
              <option value="">All regions</option>
              <option value="with-churches">Regions with churches</option>
              <option value="without-churches">Regions without churches</option>
            </select>
          </label>
        </div>
        <p aria-live="polite" className="mt-4 border-t border-[#edf0ec] pt-3 text-xs text-[#7b877f]">
          Showing {filteredRegions.length} of {accessibleRegions.length} regions
        </p>
      </section>

      {filteredRegions.length ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)] md:block">
            <table className="w-full border-collapse text-left">
              <thead className="bg-[#f7f8f5]">
                <tr>
                  {["Region", "Regional overseer", "Local churches", "Actions"].map(
                    (heading) => (
                      <th
                        className="border-b border-[#e8ebe6] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#748078]"
                        key={heading}
                        scope="col"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {filteredRegions.map((region) => (
                  <tr className="hover:bg-[#fafbf9]" key={region.id}>
                    <td className="px-5 py-4 text-sm font-semibold text-[#304137]">
                      {region.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#68756d]">
                      {getOverseerName(region.overseerMemberId)}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#68756d]">
                      {churchCounts.get(region.id) ?? 0}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 text-xs font-medium">
                        <Link
                          className="text-[#3d7054] hover:text-[#234b37]"
                          href={`/regions/${region.id}`}
                        >
                          View
                        </Link>
                        {canManageStructure && (
                          <Link
                            className="text-[#748078] hover:text-[#304137]"
                            href={`/regions/${region.id}/edit`}
                          >
                            Edit
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {filteredRegions.map((region) => (
              <article
                className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
                key={region.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#304137]">
                      {region.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#748078]">
                      {getOverseerName(region.overseerMemberId)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#edf3ed] px-2.5 py-1 text-xs font-medium text-[#3d7054]">
                    {churchCounts.get(region.id) ?? 0}{" "}
                    {(churchCounts.get(region.id) ?? 0) === 1
                      ? "church"
                      : "churches"}
                  </span>
                </div>
                <div className="mt-4 flex gap-4 border-t border-[#edf0ec] pt-3 text-xs font-medium">
                  <Link
                    className="text-[#3d7054]"
                    href={`/regions/${region.id}`}
                  >
                    View details
                  </Link>
                  {canManageStructure && (
                    <Link
                      className="text-[#748078]"
                      href={`/regions/${region.id}/edit`}
                    >
                      Edit region
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dce3db] bg-white px-5 py-14 text-center">
          <h2 className="text-sm font-semibold text-[#34463c]">
            No regions found
          </h2>
          <p className="mt-1.5 text-sm text-[#879189]">
            Try a different search or filter.
          </p>
        </div>
      )}
    </main>
  );
}
