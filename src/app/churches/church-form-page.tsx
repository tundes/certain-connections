"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useChurchNetwork } from "../members/member-store";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

export default function ChurchFormPage({ churchId }: { churchId?: string }) {
  const router = useRouter();
  const {
    regions,
    localChurches,
    addChurch,
    updateChurch,
  } = useChurchNetwork();
  const church = localChurches.find((record) => record.id === churchId);
  const isEditing = churchId !== undefined;
  const [name, setName] = useState(() => church?.name ?? "");
  const [regionId, setRegionId] = useState(() => church?.regionId ?? "");
  const [pastor, setPastor] = useState(() => church?.pastor ?? "");
  const [address, setAddress] = useState(() => church?.address ?? "");
  const [email, setEmail] = useState(() => church?.email ?? "");
  const [telephone, setTelephone] = useState(() => church?.telephone ?? "");
  const [error, setError] = useState("");

  if (isEditing && !church) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            Local church not found
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            This sample record may have been cleared by a page refresh.
          </p>
          <Link
            className="mt-5 inline-flex text-sm font-medium text-[#3d7054] hover:text-[#234b37]"
            href="/churches"
          >
            Return to local churches
          </Link>
        </div>
      </main>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedFields = [
      normalizedName,
      regionId,
      pastor.trim(),
      address.trim(),
      email.trim(),
      telephone.trim(),
    ];
    if (
      normalizedFields.some((value) => !value) ||
      !regions.some((region) => region.id === regionId)
    ) {
      setError("Complete all fields and choose an existing region.");
      return;
    }
    const duplicate = localChurches.some(
      (record) =>
        record.id !== churchId &&
        record.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase(),
    );
    if (duplicate) {
      setError("A local church with this name already exists.");
      return;
    }

    const input = {
      name: normalizedName,
      regionId,
      pastor: pastor.trim(),
      address: address.trim(),
      email: email.trim(),
      telephone: telephone.trim(),
    };
    if (church) {
      updateChurch(church.id, input);
    } else {
      addChurch(input);
    }
    router.push("/churches");
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
          <Link className="hover:text-[#3d7054]" href="/churches">
            Local churches
          </Link>
          <span className="mx-2 text-[#bbc3bc]">/</span>
          {church ? "Edit local church" : "Add local church"}
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
          {church ? "Edit local church" : "Add local church"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#748078]">
          Maintain the church contact details and regional assignment.
        </p>
      </header>

      {regions.length === 0 ? (
        <div className="max-w-2xl rounded-2xl border border-[#e8ebe6] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#304137]">
            Create a region first
          </h2>
          <p className="mt-1.5 text-sm text-[#748078]">
            Every local church must belong to an existing region.
          </p>
          <Link
            className="mt-4 inline-flex text-sm font-medium text-[#3d7054]"
            href="/regions/new"
          >
            Add region
          </Link>
        </div>
      ) : (
        <form
          className="max-w-2xl rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-7"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Church name<span className="ml-1 text-[#a75c4d]">*</span></span>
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
              <span>Region<span className="ml-1 text-[#a75c4d]">*</span></span>
              <select
                className={fieldClassName}
                onChange={(event) => setRegionId(event.target.value)}
                required
                value={regionId}
              >
                <option disabled value="">
                  Select region
                </option>
                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Pastor<span className="ml-1 text-[#a75c4d]">*</span></span>
              <input
                autoComplete="name"
                className={fieldClassName}
                onChange={(event) => setPastor(event.target.value)}
                required
                value={pastor}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Email address<span className="ml-1 text-[#a75c4d]">*</span></span>
              <input
                autoComplete="email"
                className={fieldClassName}
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e] sm:col-span-2">
              <span>Address<span className="ml-1 text-[#a75c4d]">*</span></span>
              <input
                autoComplete="street-address"
                className={fieldClassName}
                onChange={(event) => setAddress(event.target.value)}
                required
                value={address}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Telephone number<span className="ml-1 text-[#a75c4d]">*</span></span>
              <input
                autoComplete="tel"
                className={fieldClassName}
                onChange={(event) => setTelephone(event.target.value)}
                placeholder="+44 7700 900123"
                required
                type="tel"
                value={telephone}
              />
            </label>
          </div>
          {error && (
            <p className="mt-4 text-sm text-[#a34d3e]" role="alert">
              {error}
            </p>
          )}
          <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ec] pt-5 sm:flex-row sm:justify-end">
            <Link
              className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-[#65736c] transition hover:bg-[#eff2ed]"
              href="/churches"
            >
              Cancel
            </Link>
            <button
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#28543e] px-5 text-sm font-medium text-white transition hover:bg-[#1f4533]"
              type="submit"
            >
              Save local church
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
