"use client";

import type { ReactNode } from "react";
import type { LocalChurch, Region } from "../members/member-store";

export const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

export function formatDate(value: string) {
  if (!value) return "Not set";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function todayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
          {eyebrow}
        </p>
        <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#748078]">{description}</p>
      </div>
      {action}
    </header>
  );
}

export function RecordDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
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
        aria-labelledby="outreach-dialog-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-2xl bg-[#fbfcfa] shadow-[0_24px_80px_rgba(9,24,16,0.28)]"
        role="dialog"
        tabIndex={-1}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8ebe6] bg-[#fbfcfa]/95 px-5 py-4 backdrop-blur sm:px-7">
          <h2
            className="text-lg font-semibold tracking-[-0.025em] text-[#21372b]"
            id="outreach-dialog-title"
          >
            {title}
          </h2>
          <button
            aria-label="Close dialog"
            className="flex size-9 items-center justify-center rounded-full text-[#718078] transition hover:bg-[#eff2ed] hover:text-[#304137]"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function DateLocationFilters({
  regions,
  churches,
  regionId,
  churchId,
  startDate,
  endDate,
  onRegionChange,
  onChurchChange,
  onStartDateChange,
  onEndDateChange,
}: {
  regions: Region[];
  churches: LocalChurch[];
  regionId: string;
  churchId: string;
  startDate: string;
  endDate: string;
  onRegionChange: (value: string) => void;
  onChurchChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}) {
  const visibleChurches = churches.filter(
    (church) => !regionId || church.regionId === regionId,
  );
  const invalidDateRange =
    Boolean(startDate && endDate) && startDate > endDate;

  return (
    <section
      aria-label="Record filters"
      className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Region
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => onRegionChange(event.target.value)}
            value={regionId}
          >
            <option value="">All accessible regions</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Local church
          </span>
          <select
            className={fieldClassName}
            disabled={!visibleChurches.length}
            onChange={(event) => onChurchChange(event.target.value)}
            value={churchId}
          >
            <option value="">All accessible churches</option>
            {visibleChurches.map((church) => (
              <option key={church.id} value={church.id}>
                {church.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            From date
          </span>
          <input
            className={fieldClassName}
            max={endDate || undefined}
            onChange={(event) => onStartDateChange(event.target.value)}
            type="date"
            value={startDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            To date
          </span>
          <input
            className={fieldClassName}
            min={startDate || undefined}
            onChange={(event) => onEndDateChange(event.target.value)}
            type="date"
            value={endDate}
          />
        </label>
      </div>
      {invalidDateRange && (
        <p className="mt-3 text-xs text-[#a34d3e]" role="alert">
          Start date must be on or before the end date.
        </p>
      )}
    </section>
  );
}

export function StatCard({
  label,
  value,
  note,
}: {
  label: string;
  value: string | number;
  note?: string;
}) {
  return (
    <article className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)]">
      <p className="text-xs font-medium leading-5 text-[#718078]">{label}</p>
      <p className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.04em] text-[#1d3328]">
        {value}
      </p>
      {note && <p className="mt-3 text-xs text-[#879189]">{note}</p>}
    </article>
  );
}

export function StatusPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-[#edf3ed] px-2.5 py-1 text-[11px] font-medium text-[#3d7054]">
      {children}
    </span>
  );
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-xl border border-[#efded9] bg-[#fff9f7] px-4 py-3 text-sm text-[#a34d3e]"
      role="alert"
    >
      {children}
    </p>
  );
}

export function SampleDataNotice() {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
      <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
      Sample records only. Role preview scopes the screens but does not replace
      real authentication or server-side permissions. Changes reset on refresh.
    </div>
  );
}

export function FilterSearch({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative mb-4 block">
      <span className="sr-only">{label}</span>
      <input
        className={`${fieldClassName} bg-white`}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}
