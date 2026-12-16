"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "../components/icons";
import {
  canManageUser,
  getAssignableUserRoles,
  isUserWithinManagementScope,
  UserManagementError,
  userRoles,
  useChurchNetwork,
  type AppUser,
  type LocalChurch,
} from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

function getAssignedRegion(
  user: AppUser,
  regionNameById: Map<string, string>,
  churchById: Map<string, LocalChurch>,
) {
  if (user.role === "National Administrator") return "All regions";
  const regionId =
    user.regionId ?? churchById.get(user.churchId ?? "")?.regionId;
  return regionId
    ? regionNameById.get(regionId) ?? "Region unavailable"
    : "Not assigned";
}

function getAssignedChurch(
  user: AppUser,
  churchById: Map<string, LocalChurch>,
) {
  if (user.role === "National Administrator") return "All churches";
  if (!user.churchId) return "—";
  return churchById.get(user.churchId)?.name ?? "Church unavailable";
}

export default function UsersDirectory() {
  const {
    users,
    regions,
    localChurches,
    currentUser,
    deactivateUser,
    reactivateUser,
  } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actionError, setActionError] = useState("");

  const regionNameById = useMemo(
    () => new Map(regions.map((region) => [region.id, region.name])),
    [regions],
  );
  const churchById = useMemo(
    () => new Map(localChurches.map((church) => [church.id, church])),
    [localChurches],
  );
  const usersInScope = users.filter((user) =>
    isUserWithinManagementScope(currentUser, user, localChurches),
  );
  const filteredUsers = usersInScope.filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    const matchesStatus =
      !statusFilter ||
      (statusFilter === "active" ? user.active : !user.active);
    return matchesSearch && matchesRole && matchesStatus;
  });

  function toggleUserStatus(user: AppUser) {
    try {
      if (user.active) {
        deactivateUser(user.id);
      } else {
        reactivateUser(user.id);
      }
      setActionError("");
    } catch (error) {
      if (error instanceof UserManagementError) {
        setActionError(error.message);
        return;
      }
      throw error;
    }
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Administration
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Users &amp; roles
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            Assign users a network, regional, or local church role.
          </p>
        </div>
        {getAssignableUserRoles(currentUser.role).length > 0 && (
          <Link
            className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white transition hover:bg-[#1f4533]"
            href="/users/new"
          >
            <Icon className="size-[17px]" name="plus" />
            Add User
          </Link>
        )}
      </header>

      <div className="mb-5 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        Sample users only. Role hierarchy and assignment scope are enforced in
        the app; server-side enforcement will still be needed when
        authentication is introduced. Changes reset on refresh.
      </div>

      {actionError && (
        <p className="mb-4 text-sm text-[#a34d3e]" role="alert">
          {actionError}
        </p>
      )}

      <section
        aria-label="User filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_minmax(200px,0.7fr)_minmax(150px,0.5fr)]">
          <label className="relative block">
            <span className="sr-only">Search users by name or email</span>
            <Icon
              className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#909a92]"
              name="search"
            />
            <input
              className={`${fieldClassName} pl-10`}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email"
              type="search"
              value={search}
            />
          </label>
          <label className="block">
            <span className="sr-only">Filter by role</span>
            <select
              className={fieldClassName}
              onChange={(event) => setRoleFilter(event.target.value)}
              value={roleFilter}
            >
              <option value="">All roles</option>
              {userRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by status</span>
            <select
              className={fieldClassName}
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>
        <p aria-live="polite" className="mt-4 border-t border-[#edf0ec] pt-3 text-xs text-[#7b877f]">
          Showing {filteredUsers.length} of {usersInScope.length} users in your scope
        </p>
      </section>

      {filteredUsers.length ? (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead className="bg-[#f7f8f5]">
                  <tr>
                    {["Name", "Email", "Role", "Region", "Local church", "Status", "Actions"].map(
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
                  {filteredUsers.map((user) => (
                    <tr className="hover:bg-[#fafbf9]" key={user.id}>
                      <td className="px-4 py-4 text-sm font-medium text-[#304137]">
                        {user.name}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {user.email}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {user.role}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {getAssignedRegion(user, regionNameById, churchById)}
                      </td>
                      <td className="px-4 py-4 text-sm text-[#68756d]">
                        {getAssignedChurch(user, churchById)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            user.active
                              ? "bg-[#edf3ed] text-[#3d7054]"
                              : "bg-[#f3f0ed] text-[#7c726a]"
                          }`}
                        >
                          {user.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3 text-xs font-medium">
                          {canManageUser(currentUser, user, localChurches) && (
                            <>
                              <Link
                                className="text-[#3d7054] hover:text-[#234b37]"
                                href={`/users/${user.id}/edit`}
                              >
                                Edit
                              </Link>
                              <button
                                className="text-[#748078] hover:text-[#304137]"
                                onClick={() => toggleUserStatus(user)}
                                type="button"
                              >
                                {user.active ? "Deactivate" : "Reactivate"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-3 md:hidden">
            {filteredUsers.map((user) => (
              <article
                className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
                key={user.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#304137]">
                      {user.name}
                    </h2>
                    <p className="mt-1 break-all text-xs text-[#748078]">
                      {user.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      user.active
                        ? "bg-[#edf3ed] text-[#3d7054]"
                        : "bg-[#f3f0ed] text-[#7c726a]"
                    }`}
                  >
                    {user.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf0ec] pt-4">
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wide text-[#929b94]">
                      Role
                    </dt>
                    <dd className="mt-1 text-xs text-[#536259]">{user.role}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wide text-[#929b94]">
                      Region
                    </dt>
                    <dd className="mt-1 text-xs text-[#536259]">
                      {getAssignedRegion(user, regionNameById, churchById)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wide text-[#929b94]">
                      Local church
                    </dt>
                    <dd className="mt-1 text-xs text-[#536259]">
                      {getAssignedChurch(user, churchById)}
                    </dd>
                  </div>
                </dl>
                {canManageUser(currentUser, user, localChurches) && (
                  <div className="mt-4 flex gap-4 border-t border-[#edf0ec] pt-3 text-xs font-medium">
                    <Link
                      className="text-[#3d7054]"
                      href={`/users/${user.id}/edit`}
                    >
                      Edit user
                    </Link>
                    <button
                      className="text-[#748078]"
                      onClick={() => toggleUserStatus(user)}
                      type="button"
                    >
                      {user.active ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dce3db] bg-white px-5 py-14 text-center">
          <h2 className="text-sm font-semibold text-[#34463c]">
            No users found
          </h2>
          <p className="mt-1.5 text-sm text-[#879189]">
            Try a different search, role, or status filter.
          </p>
        </div>
      )}
    </main>
  );
}
