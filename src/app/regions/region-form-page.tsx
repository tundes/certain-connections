"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  getMemberName,
  useChurchNetwork,
} from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

export default function RegionFormPage({ regionId }: { regionId?: string }) {
  const router = useRouter();
  const { regions, members, addRegion, updateRegion } = useChurchNetwork();
  const region = regions.find((record) => record.id === regionId);
  const isEditing = regionId !== undefined;
  const [name, setName] = useState(() => region?.name ?? "");
  const [overseerMemberId, setOverseerMemberId] = useState(
    () => region?.overseerMemberId ?? "",
  );
  const [error, setError] = useState("");
  const eligibleOverseers = members.filter((member) =>
    member.churchRoles.includes("Regional Overseer"),
  );
  const selectedOverseerMemberId = eligibleOverseers.some(
    (member) => member.id === overseerMemberId,
  )
    ? overseerMemberId
    : "";

  if (isEditing && !region) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            Region not found
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            This sample region may have been cleared by a page refresh.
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    if (!normalizedName || !selectedOverseerMemberId) {
      setError(
        eligibleOverseers.length
          ? "Enter a region name and select a Regional Overseer."
          : "Add a member with the Church Position Regional Overseer before saving this region.",
      );
      return;
    }
    const duplicate = regions.some(
      (record) =>
        record.id !== regionId &&
        record.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase(),
    );
    if (duplicate) {
      setError("A region with this name already exists.");
      return;
    }

    const input = {
      name: normalizedName,
      overseerMemberId: selectedOverseerMemberId,
    };
    if (region) {
      updateRegion(region.id, input);
      router.push(`/regions/${region.id}`);
    } else {
      addRegion(input);
      router.push("/regions");
    }
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
          <Link className="hover:text-[#3d7054]" href="/regions">
            Regions
          </Link>
          <span className="mx-2 text-[#bbc3bc]">/</span>
          {region ? "Edit region" : "Add region"}
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
          {region ? "Edit region" : "Add region"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#748078]">
          Add a region and associate its regional overseer.
        </p>
      </header>

      <form
        className="max-w-2xl rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-7"
        onSubmit={handleSubmit}
      >
        <div className="grid gap-5">
          <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
            <span>Region name<span className="ml-1 text-[#a75c4d]">*</span></span>
            <input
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
            <span>Regional overseer<span className="ml-1 text-[#a75c4d]">*</span></span>
            <select
              className={fieldClassName}
              disabled={!eligibleOverseers.length}
              onChange={(event) => {
                setOverseerMemberId(event.target.value);
                setError("");
              }}
              required
              value={selectedOverseerMemberId}
            >
              <option value="">
                {eligibleOverseers.length
                  ? "Select a Regional Overseer"
                  : "No eligible Regional Overseers"}
              </option>
              {eligibleOverseers.map((member) => (
                <option key={member.id} value={member.id}>
                  {getMemberName(member)}
                </option>
              ))}
            </select>
            {!eligibleOverseers.length && (
              <p className="text-xs font-normal text-[#879189]" role="status">
                Add a member with the Church Position Regional Overseer in the
                Members module before assigning this region.
              </p>
            )}
          </label>
          {error && (
            <p className="text-sm text-[#a34d3e]" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ec] pt-5 sm:flex-row sm:justify-end">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-[#65736c] transition hover:bg-[#eff2ed]"
            href={region ? `/regions/${region.id}` : "/regions"}
          >
            Cancel
          </Link>
          <button
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#28543e] px-5 text-sm font-medium text-white transition hover:bg-[#1f4533]"
            disabled={!eligibleOverseers.length}
            type="submit"
          >
            Save region
          </button>
        </div>
      </form>
    </main>
  );
}
