"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  canManageUser,
  getAssignableUserRoles,
  UserManagementError,
  useChurchNetwork,
  type UserRole,
} from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

function getRoleScope(role: UserRole) {
  if (role === "National Administrator") return "all";
  if (
    role === "Regional Overseer" ||
    role === "Regional Administrator"
  ) {
    return "region";
  }
  return "church";
}

function getRoleDescription(role: UserRole) {
  const scope = getRoleScope(role);
  if (scope === "all") {
    return "Intended scope: all regions and local churches.";
  }
  if (scope === "region") {
    return "Intended scope: members and churches in the assigned region.";
  }
  return "Intended scope: members and records for the assigned local church.";
}

export default function UserFormPage({ userId }: { userId?: string }) {
  const router = useRouter();
  const { users, regions, localChurches, currentUser, addUser, updateUser } =
    useChurchNetwork();
  const user = users.find((record) => record.id === userId);
  const isEditing = userId !== undefined;
  const assignableRoles = getAssignableUserRoles(currentUser.role);
  const canEditUser = Boolean(
    user && canManageUser(currentUser, user, localChurches),
  );
  const hasRegionalScope =
    currentUser.role === "Regional Overseer" ||
    currentUser.role === "Regional Administrator";
  const hasChurchScope =
    currentUser.role === "Local Church Pastor" ||
    currentUser.role === "Local Church Administrator";
  const allowedRegions =
    currentUser.role === "National Administrator"
      ? regions
      : hasRegionalScope && currentUser.regionId
        ? regions.filter((region) => region.id === currentUser.regionId)
        : [];
  const allowedChurches =
    currentUser.role === "National Administrator"
      ? localChurches
      : hasRegionalScope && currentUser.regionId
        ? localChurches.filter(
            (church) => church.regionId === currentUser.regionId,
          )
        : hasChurchScope && currentUser.churchId
          ? localChurches.filter(
              (church) => church.id === currentUser.churchId,
            )
          : [];
  const [name, setName] = useState(() => user?.name ?? "");
  const [email, setEmail] = useState(() => user?.email ?? "");
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    () => user?.role ?? assignableRoles[0] ?? "Local Church Administrator",
  );
  const role = assignableRoles.includes(selectedRole)
    ? selectedRole
    : assignableRoles[0] ?? "Local Church Administrator";
  const [regionId, setRegionId] = useState(() => user?.regionId ?? "");
  const [churchId, setChurchId] = useState(() => user?.churchId ?? "");
  const [error, setError] = useState("");

  const assignedRegionId = allowedRegions.some(
    (region) => region.id === regionId,
  )
    ? regionId
    : currentUser.regionId &&
        allowedRegions.some((region) => region.id === currentUser.regionId)
      ? currentUser.regionId
      : "";
  const assignedChurchId = allowedChurches.some(
    (church) => church.id === churchId,
  )
    ? churchId
    : currentUser.churchId &&
        allowedChurches.some((church) => church.id === currentUser.churchId)
      ? currentUser.churchId
      : "";

  if (isEditing && !user) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            User not found
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            This sample user may have been cleared by a page refresh.
          </p>
          <Link
            className="mt-5 inline-flex text-sm font-medium text-[#3d7054] hover:text-[#234b37]"
            href="/users"
          >
            Return to users
          </Link>
        </div>
      </main>
    );
  }

  if (
    (isEditing && !canEditUser) ||
    (!isEditing && assignableRoles.length === 0)
  ) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            User management unavailable
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            You are not authorized to {isEditing ? "edit this user" : "create users"}.
          </p>
          <Link
            className="mt-5 inline-flex text-sm font-medium text-[#3d7054] hover:text-[#234b37]"
            href="/users"
          >
            Return to users
          </Link>
        </div>
      </main>
    );
  }

  const scope = getRoleScope(role);

  function handleRoleChange(value: string) {
    const nextRole = assignableRoles.find((option) => option === value);
    if (!nextRole) return;
    if (getRoleScope(nextRole) !== getRoleScope(role)) {
      setRegionId(
        getRoleScope(nextRole) === "region" ? currentUser.regionId ?? "" : "",
      );
      setChurchId(
        getRoleScope(nextRole) === "church" ? currentUser.churchId ?? "" : "",
      );
    }
    setSelectedRole(nextRole);
    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      name: name.trim(),
      email: email.trim(),
      role,
      regionId: scope === "region" ? assignedRegionId : null,
      churchId: scope === "church" ? assignedChurchId : null,
    };

    try {
      if (user) {
        updateUser(user.id, input);
      } else {
        addUser(input);
      }
      router.push("/users");
    } catch (caughtError) {
      if (caughtError instanceof UserManagementError) {
        setError(caughtError.message);
        return;
      }
      throw caughtError;
    }
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
          <Link className="hover:text-[#3d7054]" href="/users">
            Users &amp; roles
          </Link>
          <span className="mx-2 text-[#bbc3bc]">/</span>
          {user ? "Edit user" : "Add user"}
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
          {user ? "Edit user" : "Add user"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#748078]">
          Add contact details and assign the user&apos;s role and intended scope.
        </p>
      </header>

      <div className="mb-5 max-w-2xl rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        Sample user management enforces role hierarchy and assignment scope in
        the app. Server-side enforcement will still be needed when
        authentication is introduced.
      </div>

      <form
        className="max-w-2xl rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-7"
        onSubmit={handleSubmit}
      >
        <div className="grid gap-5">
          <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
            <span>
              Full name<span className="ml-1 text-[#a75c4d]">*</span>
            </span>
            <input
              autoComplete="name"
              autoFocus
              className={fieldClassName}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              required
              value={name}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
            <span>
              Email address<span className="ml-1 text-[#a75c4d]">*</span>
            </span>
            <input
              autoComplete="email"
              className={fieldClassName}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
            <span>
              User role<span className="ml-1 text-[#a75c4d]">*</span>
            </span>
            <select
              className={fieldClassName}
              onChange={(event) => handleRoleChange(event.target.value)}
              required
              value={role}
            >
              {assignableRoles.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          {scope === "region" && (
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>
                Assigned region<span className="ml-1 text-[#a75c4d]">*</span>
              </span>
              <select
                className={fieldClassName}
                onChange={(event) => setRegionId(event.target.value)}
                disabled={allowedRegions.length === 1}
                required
                value={assignedRegionId}
              >
                <option disabled value="">
                  Select region
                </option>
                {allowedRegions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {scope === "church" && (
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>
                Assigned local church
                <span className="ml-1 text-[#a75c4d]">*</span>
              </span>
              <select
                className={fieldClassName}
                onChange={(event) => setChurchId(event.target.value)}
                required
                value={assignedChurchId}
              >
                <option disabled value="">
                  Select local church
                </option>
                {allowedChurches.map((church) => {
                  const regionName = regions.find(
                    (region) => region.id === church.regionId,
                  )?.name;
                  return (
                    <option key={church.id} value={church.id}>
                      {church.name}
                      {regionName ? ` — ${regionName}` : ""}
                    </option>
                  );
                })}
              </select>
            </label>
          )}

          <p className="rounded-xl bg-[#f7f8f5] px-4 py-3 text-xs leading-5 text-[#65736c]">
            {getRoleDescription(role)}
          </p>
        </div>

        {error && (
          <p className="mt-4 text-sm text-[#a34d3e]" role="alert">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ec] pt-5 sm:flex-row sm:justify-end">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-[#65736c] transition hover:bg-[#eff2ed]"
            href="/users"
          >
            Cancel
          </Link>
          <button
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#28543e] px-5 text-sm font-medium text-white transition hover:bg-[#1f4533]"
            type="submit"
          >
            Save user
          </button>
        </div>
      </form>
    </main>
  );
}
