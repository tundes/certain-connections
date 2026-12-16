"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../components/icons";
import { getUserScope, useChurchNetwork } from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

export default function ChurchesDirectory() {
  const { regions, localChurches, currentUser } = useChurchNetwork();
  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const canManageStructure = currentUser.role === "National Administrator";
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");

  const activeRegionFilter = accessibleRegions.some(
    (region) => region.id === regionFilter,
  )
    ? regionFilter
    : "";
  const regionNameById = new Map(
    regions.map((region) => [region.id, region.name]),
  );
  const filteredChurches = accessibleChurches.filter((church) => {
    const regionName = regionNameById.get(church.regionId) ?? "";
    const matchesSearch = [
      church.name,
      regionName,
      church.pastor,
      church.address,
      church.email,
      church.telephone,
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase());
    const matchesRegion =
      !activeRegionFilter || church.regionId === activeRegionFilter;
    return matchesSearch && matchesRegion;
  });

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Structure
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Local churches
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            {canManageStructure
              ? "Find and manage congregations and their regional assignments."
              : "View the local churches in your authorised scope."}
          </p>
        </div>
        {canManageStructure && (
          <Link
            className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white transition hover:bg-[#1f4533]"
            href="/churches/new"
          >
            <Icon className="size-[17px]" name="plus" />
            Add Local Church
          </Link>
        )}
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        Sample data only. Changes stay in memory and reset when you refresh.
      </div>

      <section
        aria-label="Local church directory filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_minmax(180px,0.55fr)]">
          <label className="relative block">
            <span className="sr-only">
              Search local churches, pastors, addresses or contact details
            </span>
            <Icon
              className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#909a92]"
              name="search"
            />
            <input
              className={`${fieldClassName} pl-10`}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search churches, pastors or contact details"
              type="search"
              value={search}
            />
          </label>
          <label className="block">
            <span className="sr-only">Filter local churches by region</span>
            <select
              className={fieldClassName}
              onChange={(event) => setRegionFilter(event.target.value)}
              value={activeRegionFilter}
            >
              <option value="">All regions</option>
              {accessibleRegions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p aria-live="polite" className="mt-4 border-t border-[#edf0ec] pt-3 text-xs text-[#7b877f]">
          Showing {filteredChurches.length} of {accessibleChurches.length} local
          churches
        </p>
      </section>

      {filteredChurches.length ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)] xl:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead className="bg-[#f7f8f5]">
                  <tr>
                    {["Church", "Region", "Pastor", "Address", "Contact", "Action"].map(
                      (heading) => (
                        <th
                          className="border-b border-[#e8ebe6] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#748078]"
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
                  {filteredChurches.map((church) => (
                    <tr className="hover:bg-[#fafbf9]" key={church.id}>
                      <td className="px-4 py-4 text-sm font-semibold text-[#304137]">
                        {church.name}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {regionNameById.get(church.regionId) ?? "Unassigned"}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {church.pastor}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {church.address}
                      </td>
                      <td className="px-4 py-4 text-xs leading-5 text-[#68756d]">
                        <a
                          className="block hover:text-[#3d7054]"
                          href={`mailto:${church.email}`}
                        >
                          {church.email}
                        </a>
                        <a
                          className="block hover:text-[#3d7054]"
                          href={`tel:${church.telephone}`}
                        >
                          {church.telephone}
                        </a>
                      </td>
                      <td className="px-4 py-4">
                        {canManageStructure && (
                          <Link
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#3d7054] transition hover:bg-[#edf3ed]"
                            href={`/churches/${church.id}/edit`}
                          >
                            <Icon className="size-3.5" name="edit" />
                            Edit
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-3 xl:hidden">
            {filteredChurches.map((church) => (
              <article
                className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
                key={church.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#304137]">
                      {church.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#3d7054]">
                      {regionNameById.get(church.regionId) ?? "Unassigned"}
                    </p>
                  </div>
                  {canManageStructure && (
                    <Link
                      aria-label={`Edit ${church.name}`}
                      className="rounded-lg p-2 text-[#3d7054] hover:bg-[#edf3ed]"
                      href={`/churches/${church.id}/edit`}
                    >
                      <Icon className="size-4" name="edit" />
                    </Link>
                  )}
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#edf0ec] pt-4">
                  {[
                    { label: "Pastor", value: church.pastor },
                    { label: "Address", value: church.address },
                    { label: "Email", value: church.email },
                    { label: "Telephone", value: church.telephone },
                  ].map((field) => (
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
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dce3db] bg-white px-5 py-14 text-center">
          <h2 className="text-sm font-semibold text-[#34463c]">
            No local churches found
          </h2>
          <p className="mt-1.5 text-sm text-[#879189]">
            Try a different search or region filter.
          </p>
        </div>
      )}
    </main>
  );
}
