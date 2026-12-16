"use client";

import Link from "next/link";
import {
  getMemberName,
  getUserScope,
  useChurchNetwork,
} from "../members/member-store";

export default function RegionDetails({ regionId }: { regionId: string }) {
  const { regions, members, localChurches, currentUser } = useChurchNetwork();
  const scope = getUserScope(currentUser, regions, localChurches);
  const region = regions.find((record) => record.id === regionId);
  const overseer = members.find(
    (member) =>
      member.id === region?.overseerMemberId &&
      member.churchRoles.includes("Regional Overseer"),
  );
  const canManageStructure = currentUser.role === "National Administrator";
  const hasRegionAccess = scope.regionIds.includes(regionId);
  const churches = localChurches.filter(
    (church) =>
      church.regionId === regionId && scope.churchIds.includes(church.id),
  );

  if (!region || !hasRegionAccess) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            Region unavailable
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            This region is unavailable in the selected user&apos;s authorised scope.
          </p>
          <Link
            className="mt-5 inline-flex text-sm font-medium text-[#3d7054] hover:text-[#234b37]"
            href="/regions"
          >
            Return to regions
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            <Link className="hover:text-[#3d7054]" href="/regions">
              Regions
            </Link>
            <span className="mx-2 text-[#bbc3bc]">/</span>
            Details
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            {region.name}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            Regional overseer:{" "}
            {overseer ? getMemberName(overseer) : "No Regional Overseer assigned"}
          </p>
        </div>
        {canManageStructure && (
          <Link
            className="inline-flex h-10 w-fit items-center justify-center rounded-xl border border-[#dfe5de] bg-white px-4 text-sm font-medium text-[#3d5d49] transition hover:bg-[#f5f7f3]"
            href={`/regions/${region.id}/edit`}
          >
            Edit region
          </Link>
        )}
      </header>

      <section
        aria-labelledby="region-churches-heading"
        className="overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
      >
        <div className="flex flex-col gap-2 border-b border-[#edf0ec] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2
              className="text-sm font-semibold text-[#304137]"
              id="region-churches-heading"
            >
              Local churches
            </h2>
            <p className="mt-1 text-xs text-[#879189]">
              {churches.length} {churches.length === 1 ? "church" : "churches"} in
              this region
            </p>
          </div>
          {canManageStructure && (
            <Link
              className="inline-flex h-9 w-fit items-center justify-center gap-1.5 rounded-lg bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] transition hover:bg-[#e1ece2]"
              href="/churches/new"
            >
              Add local church
            </Link>
          )}
        </div>
        {churches.length ? (
          <ul className="divide-y divide-[#edf0ec]">
            {churches.map((church) => (
              <li
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                key={church.id}
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-[#304137]">
                    {church.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#879189]">
                    {church.pastor} <span className="mx-1.5">/</span>{" "}
                    {church.address}
                  </p>
                </div>
                {canManageStructure && (
                  <Link
                    className="text-xs font-medium text-[#3d7054] hover:text-[#234b37]"
                    href={`/churches/${church.id}/edit`}
                  >
                    Edit church
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-[#879189]">
            No local churches are assigned to this region yet.
          </p>
        )}
      </section>
    </main>
  );
}
