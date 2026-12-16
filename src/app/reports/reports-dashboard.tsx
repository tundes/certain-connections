"use client";

import { useState } from "react";
import { Icon } from "../components/icons";
import {
  userCanAccessLocation,
  getMemberChurchPositions,
  churchPositionOptions,
  useChurchNetwork,
  type Member,
  type ChurchPosition,
} from "../members/member-store";

type CountRow = {
  label: string;
  count: number;
};

type DateRangePreset =
  | "this-month"
  | "last-month"
  | "this-quarter"
  | "this-year"
  | "all-time"
  | "custom";

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

const dateRangePresets: { value: DateRangePreset; label: string }[] = [
  { value: "this-month", label: "This Month" },
  { value: "last-month", label: "Last Month" },
  { value: "this-quarter", label: "This Quarter" },
  { value: "this-year", label: "This Year" },
  { value: "all-time", label: "All Time" },
  { value: "custom", label: "Custom Range" },
];

const ageGroups = ["Under 18", "18–29", "30–44", "45–59", "60+", "Not specified"];
const genderGroups = ["Female", "Male", "Non-binary", "Prefer not to say", "Not specified"];
const maritalStatusGroups = [
  "Single",
  "Married",
  "Separated",
  "Divorced",
  "Widowed",
  "Not specified",
];
const workStatusGroups = [
  "Employed",
  "Self-employed",
  "Unemployed",
  "Student",
  "Retired",
  "Not specified",
];
const workAreaGroups = [
  "Education",
  "Healthcare",
  "IT",
  "Student",
  "Business",
  "Other",
  "Not specified",
];

function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPresetDateRange(preset: Exclude<DateRangePreset, "custom">) {
  const today = new Date();
  const todayValue = formatDateInput(today);
  const year = today.getFullYear();
  const month = today.getMonth();

  switch (preset) {
    case "this-month":
      return {
        startDate: formatDateInput(new Date(year, month, 1)),
        endDate: todayValue,
      };
    case "last-month":
      return {
        startDate: formatDateInput(new Date(year, month - 1, 1)),
        endDate: formatDateInput(new Date(year, month, 0)),
      };
    case "this-quarter":
      return {
        startDate: formatDateInput(
          new Date(year, Math.floor(month / 3) * 3, 1),
        ),
        endDate: todayValue,
      };
    case "this-year":
      return { startDate: `${year}-01-01`, endDate: todayValue };
    case "all-time":
      return { startDate: "", endDate: "" };
  }
}

function isDateRangePreset(value: string): value is DateRangePreset {
  return dateRangePresets.some((preset) => preset.value === value);
}

function getAgeGroup(dateOfBirth: string): string {
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  if (!year || !month || !day) return "Not specified";

  const today = new Date();
  let age = today.getFullYear() - year;
  const birthdayHasPassed =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);
  if (!birthdayHasPassed) age -= 1;
  if (age < 0) return "Not specified";
  if (age < 18) return "Under 18";
  if (age < 30) return "18–29";
  if (age < 45) return "30–44";
  if (age < 60) return "45–59";
  return "60+";
}

function countBy(
  members: Member[],
  getLabel: (member: Member) => string,
  orderedLabels: string[] = [],
): CountRow[] {
  const counts = new Map(orderedLabels.map((label) => [label, 0]));
  for (const member of members) {
    const label = getLabel(member).trim() || "Not specified";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()].map(([label, count]) => ({ label, count }));
}

function escapeCsvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function downloadCsv(rows: (string | number)[][]) {
  const csv = rows
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `church-membership-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function ReportChart({
  title,
  rows,
}: {
  title: string;
  rows: CountRow[];
}) {
  const maxCount = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
      <h2 className="text-sm font-semibold text-[#304137]">{title}</h2>
      <div className="mt-5 space-y-4">
        {rows.map((row) => (
          <div className="grid grid-cols-[minmax(90px,0.8fr)_minmax(70px,1.8fr)_32px] items-center gap-3" key={row.label}>
            <span className="truncate text-xs text-[#68756d]" title={row.label}>
              {row.label}
            </span>
            <div
              aria-label={`${row.label}: ${row.count} ${
                row.count === 1 ? "member" : "members"
              }`}
              aria-valuemax={maxCount}
              aria-valuemin={0}
              aria-valuenow={row.count}
              className="h-2.5 overflow-hidden rounded-full bg-[#edf0ec]"
              role="progressbar"
            >
              <div
                className="h-full rounded-full bg-[#4b8066] transition-[width]"
                style={{ width: `${(row.count / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-right text-xs font-semibold tabular-nums text-[#43534a]">
              {row.count}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ReportsDashboard() {
  const { members, regions, localChurches, currentUser } = useChurchNetwork();
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState<ChurchPosition | "">("");
  const [datePreset, setDatePreset] =
    useState<DateRangePreset>("all-time");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const isNationalAdministrator =
    currentUser.role === "National Administrator";
  const isRegionalUser = [
    "Regional Overseer",
    "Regional Administrator",
  ].includes(currentUser.role);
  const isLocalChurchUser = !isNationalAdministrator && !isRegionalUser;
  const assignedRegion = regions.find(
    (region) => region.id === currentUser.regionId,
  );
  const assignedChurch = localChurches.find(
    (church) => church.id === currentUser.churchId,
  );
  const allowedRegions = isNationalAdministrator
    ? regions
    : isRegionalUser
      ? assignedRegion
        ? [assignedRegion]
        : []
      : assignedChurch
        ? regions.filter((region) => region.id === assignedChurch.regionId)
        : [];
  const allowedChurches = isNationalAdministrator
    ? localChurches
    : isRegionalUser && assignedRegion
      ? localChurches.filter((church) => church.regionId === assignedRegion.id)
      : assignedChurch
        ? [assignedChurch]
        : [];
  const allowedRegionIds = new Set(allowedRegions.map((region) => region.id));
  const allowedChurchIds = new Set(
    allowedChurches.map((church) => church.id),
  );
  const requestedRegionId = isNationalAdministrator
    ? allowedRegions.some((region) => region.id === regionFilter)
      ? regionFilter
      : ""
    : isRegionalUser
      ? assignedRegion?.id ?? ""
      : assignedChurch?.regionId ?? "";
  const availableChurches = allowedChurches.filter(
    (church) =>
      (!requestedRegionId || church.regionId === requestedRegionId),
  );
  const requestedChurch = availableChurches.find(
    (church) => church.id === churchFilter,
  );
  const selectedChurch = isLocalChurchUser
    ? assignedChurch
    : requestedChurch;
  const selectedChurchId = selectedChurch?.id ?? "";
  const selectedRegionId =
    requestedRegionId || selectedChurch?.regionId || "";
  const selectedRegion = allowedRegions.find(
    (region) => region.id === selectedRegionId,
  );
  const roleScopedMembers = members.filter((member) => {
    const region = regions.find((item) => item.name === member.region);
    const church = region
      ? localChurches.find(
          (item) =>
            item.regionId === region.id && item.name === member.localChurch,
        )
      : undefined;
    if (!region) {
        return isNationalAdministrator && Boolean(member.linkedUserId);
    }
    if (!church) {
        return Boolean(
          member.linkedUserId &&
            (isNationalAdministrator || isRegionalUser) &&
            allowedRegionIds.has(region.id),
        );
    }
    return Boolean(
        allowedRegionIds.has(region.id) &&
        allowedChurchIds.has(church.id) &&
        userCanAccessLocation(
          currentUser,
          region.id,
          church.id,
          regions,
          localChurches,
        ),
    );
  });
  const positionFilteredMembers = roleScopedMembers.filter(
    (member) =>
      !positionFilter ||
      getMemberChurchPositions(member).includes(positionFilter),
  );
  const hasInvalidDateRange = Boolean(
    startDate && endDate && startDate > endDate,
  );
  const dateFilteredMembers = positionFilteredMembers.filter(
    (member) =>
      !hasInvalidDateRange &&
      (!startDate || member.joinedAt >= startDate) &&
      (!endDate || member.joinedAt <= endDate),
  );
  const filteredMembers = dateFilteredMembers.filter((member) => {
    const region = regions.find((item) => item.name === member.region);
    const church = region
      ? localChurches.find(
          (item) =>
            item.regionId === region.id && item.name === member.localChurch,
        )
      : undefined;
    if (!region) {
        return Boolean(
          member.linkedUserId &&
            isNationalAdministrator &&
            !selectedRegionId &&
            !selectedChurchId,
        );
    }
    if (!church) {
        return Boolean(
          member.linkedUserId &&
            (isNationalAdministrator || isRegionalUser) &&
            allowedRegionIds.has(region.id) &&
            (!selectedRegionId || region.id === selectedRegionId) &&
            !selectedChurchId,
        );
    }
    return Boolean(
        (!selectedRegionId || region.id === selectedRegionId) &&
        (!selectedChurchId || church.id === selectedChurchId),
    );
  });
  const dateRangeDescription =
    datePreset === "all-time"
      ? "All time"
      : startDate && endDate
        ? `${startDate} to ${endDate}`
        : startDate
          ? `From ${startDate}`
          : endDate
            ? `Through ${endDate}`
            : "Select dates";

  const membershipScope =
    selectedChurch?.name ??
    selectedRegion?.name ??
    (isNationalAdministrator ? "National" : "Assigned scope");
  const regionsInScope = isLocalChurchUser
    ? []
    : selectedRegionId
      ? allowedRegions.filter((region) => region.id === selectedRegionId)
      : allowedRegions;
  const churchesInScope = selectedChurchId
    ? allowedChurches.filter((church) => church.id === selectedChurchId)
    : selectedRegionId
      ? allowedChurches.filter((church) => church.regionId === selectedRegionId)
      : allowedChurches;

  const membersByRegion = isLocalChurchUser
    ? []
    : countBy(
        filteredMembers,
        (member) => member.region,
        regionsInScope.map((region) => region.name),
      );
  const membersByChurch = countBy(
    filteredMembers,
    (member) => member.localChurch,
    churchesInScope.map((church) => church.name),
  );
  const ageBreakdown = countBy(
    filteredMembers,
    (member) => getAgeGroup(member.dateOfBirth),
    ageGroups,
  );
  const genderBreakdown = countBy(
    filteredMembers,
    (member) => member.gender,
    genderGroups,
  );
  const maritalStatusBreakdown = countBy(
    filteredMembers,
    (member) => member.maritalStatus,
    maritalStatusGroups,
  );
  const workStatusBreakdown = countBy(
    filteredMembers,
    (member) => member.workStatus,
    workStatusGroups,
  );
  const workAreaBreakdown = countBy(
    filteredMembers,
    (member) => member.workArea,
    workAreaGroups,
  );
  const churchPositionBreakdown = churchPositionOptions.map((position) => ({
    label: position,
    count: filteredMembers.filter((member) =>
      getMemberChurchPositions(member).includes(position),
    ).length,
  }));
  const churchesRepresented = new Set(
    filteredMembers.map((member) => member.localChurch).filter(Boolean),
  ).size;
  const regionsRepresented = new Set(
    filteredMembers.map((member) => member.region).filter(Boolean),
  ).size;
  const summaryStatistics = isNationalAdministrator
    ? [
        {
          label: "Members in current view",
          value: filteredMembers.length,
          note: dateRangeDescription,
          icon: "members" as const,
          accent: "bg-[#eaf2ec] text-[#3a705b]",
        },
        {
          label: "Regions represented",
          value: regionsRepresented,
          note: "In current view",
          icon: "regions" as const,
          accent: "bg-[#edf0f7] text-[#6475a1]",
        },
        {
          label: "Local churches represented",
          value: churchesRepresented,
          note: "In current view",
          icon: "churches" as const,
          accent: "bg-[#f4edf1] text-[#8c6178]",
        },
      ]
    : isRegionalUser
      ? [
          {
            label: "Members in your region",
            value: filteredMembers.length,
            note: dateRangeDescription,
            icon: "members" as const,
            accent: "bg-[#eaf2ec] text-[#3a705b]",
          },
          {
            label: "Local churches represented",
            value: churchesRepresented,
            note: "In your region",
            icon: "churches" as const,
            accent: "bg-[#edf0f7] text-[#6475a1]",
          },
        ]
      : [
          {
            label: "Members at your church",
            value: filteredMembers.length,
            note: dateRangeDescription,
            icon: "members" as const,
            accent: "bg-[#eaf2ec] text-[#3a705b]",
          },
        ];

  function handleDatePresetChange(value: string) {
    if (!isDateRangePreset(value)) return;
    setDatePreset(value);
    if (value === "custom") return;
    const range = getPresetDateRange(value);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
  }

  function exportReport() {
    const regionFilterLabel =
      selectedRegion?.name ?? "All regions";
    const churchFilterLabel =
      selectedChurch?.name ??
      (isRegionalUser
        ? `All local churches in ${assignedRegion?.name ?? "your region"}`
        : "All local churches");
    const assignedScopeLabel = isNationalAdministrator
      ? "national"
      : isRegionalUser
        ? `region ${assignedRegion?.name ?? ""}`.trim()
        : `church ${assignedChurch?.name ?? ""}`.trim();
    const rows: (string | number)[][] = [
      ["Report", "Category", "Member count"],
      ["Filters", "Region", regionFilterLabel],
      ["Filters", "Local church", churchFilterLabel],
      ["Filters", "Church position", positionFilter || "All positions"],
      [
        "Filters",
        "Date range preset",
        dateRangePresets.find((preset) => preset.value === datePreset)?.label ??
          "Custom Range",
      ],
      ["Filters", "Start date", startDate || "No limit"],
      ["Filters", "End date", endDate || "No limit"],
      [
        "Membership",
        `Members within ${assignedScopeLabel} scope during selected dates`,
        dateFilteredMembers.length,
      ],
      [
        "Membership",
        `Members in ${membershipScope} during selected dates`,
        filteredMembers.length,
      ],
      ...membersByRegion.map((row) => ["Members by region", row.label, row.count]),
      ...membersByChurch.map((row) => [
        "Members by local church",
        row.label,
        row.count,
      ]),
      ...churchPositionBreakdown.map((row) => [
        "Members by church position",
        row.label,
        row.count,
      ]),
      ...ageBreakdown.map((row) => ["Age group", row.label, row.count]),
      ...genderBreakdown.map((row) => ["Gender", row.label, row.count]),
      ...maritalStatusBreakdown.map((row) => [
        "Marital status",
        row.label,
        row.count,
      ]),
      ...workStatusBreakdown.map((row) => [
        "Employment status",
        row.label,
        row.count,
      ]),
      ...workAreaBreakdown.map((row) => ["Work area", row.label, row.count]),
    ];
    downloadCsv(rows);
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Insights
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Reporting &amp; demographics
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            {isNationalAdministrator
              ? "Explore membership totals and demographics across the national network."
              : isRegionalUser
                ? `Explore membership totals and demographics within ${assignedRegion?.name ?? "your assigned region"}.`
                : `Explore membership totals and demographics at ${assignedChurch?.name ?? "your assigned church"}.`}
          </p>
        </div>
        <button
          className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white transition hover:bg-[#1f4533] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={hasInvalidDateRange}
          onClick={exportReport}
          type="button"
        >
          <Icon className="size-[17px]" name="arrow" />
          Export CSV
        </button>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        Reports use sample member data. Filters and charts update immediately;
        nothing is saved to a database.
      </div>

      <section
        aria-label="Report filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div
          className={`grid gap-3 sm:grid-cols-2 ${
            isNationalAdministrator
              ? "xl:grid-cols-4"
              : isRegionalUser
                ? "xl:grid-cols-5"
                : "xl:grid-cols-4"
          }`}
        >
          {isNationalAdministrator && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Region
              </span>
              <select
                className={fieldClassName}
                onChange={(event) => {
                  setRegionFilter(event.target.value);
                  setChurchFilter("");
                }}
                value={requestedRegionId}
              >
                <option value="">All regions</option>
                {allowedRegions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!isLocalChurchUser && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Local church
              </span>
              <select
                className={fieldClassName}
                disabled={!availableChurches.length}
                onChange={(event) => setChurchFilter(event.target.value)}
                value={selectedChurchId}
              >
                <option value="">
                  {isRegionalUser
                    ? `All local churches in ${assignedRegion?.name ?? "your region"}`
                    : "All local churches"}
                </option>
                {availableChurches.map((church) => (
                  <option key={church.id} value={church.id}>
                    {church.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Church Position
            </span>
            <select
              className={fieldClassName}
              onChange={(event) => {
                const value = event.target.value;
                setPositionFilter(
                  churchPositionOptions.find((position) => position === value) ??
                    "",
                );
              }}
              value={positionFilter}
            >
              <option value="">All positions</option>
              {churchPositionOptions.map((position) => (
                <option key={position}>{position}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Date range
            </span>
            <select
              className={fieldClassName}
              onChange={(event) => handleDatePresetChange(event.target.value)}
              value={datePreset}
            >
              {dateRangePresets.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Start date
            </span>
            <input
              className={fieldClassName}
              max={endDate || undefined}
              onChange={(event) => {
                setStartDate(event.target.value);
                setDatePreset("custom");
              }}
              type="date"
              value={startDate}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              End date
            </span>
            <input
              className={fieldClassName}
              min={startDate || undefined}
              onChange={(event) => {
                setEndDate(event.target.value);
                setDatePreset("custom");
              }}
              type="date"
              value={endDate}
            />
          </label>
        </div>
        {hasInvalidDateRange && (
          <p className="mt-3 text-xs text-[#a34d3e]" role="alert">
            Start date must be on or before the end date.
          </p>
        )}
        {((isNationalAdministrator && (regionFilter || churchFilter)) ||
          (isRegionalUser && churchFilter) ||
          positionFilter ||
          datePreset !== "all-time") && (
          <button
            className="mt-3 text-xs font-medium text-[#3c7054] transition hover:text-[#234b37]"
            onClick={() => {
              setRegionFilter("");
              setChurchFilter("");
              setPositionFilter("");
              setDatePreset("all-time");
              setStartDate("");
              setEndDate("");
            }}
            type="button"
          >
            Clear filters
          </button>
        )}
      </section>

      <section aria-label="Membership summary">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#34463c]">
            Membership summary
          </h2>
          <span className="text-xs text-[#8a948d]">
            Current view: {membershipScope}
          </span>
        </div>
        <div
          className={`grid gap-4 sm:grid-cols-2 ${
            isNationalAdministrator
              ? "xl:grid-cols-3"
              : isRegionalUser
                ? "xl:grid-cols-2"
                : "xl:grid-cols-1"
          }`}
        >
          {summaryStatistics.map((statistic) => (
            <article
              className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
              key={statistic.label}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium leading-5 text-[#718078]">
                    {statistic.label}
                  </p>
                  <p className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.04em] text-[#1d3328]">
                    {statistic.value.toLocaleString()}
                  </p>
                </div>
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${statistic.accent}`}
                >
                  <Icon className="size-5" name={statistic.icon} />
                </span>
              </div>
              <p className="mt-4 truncate text-xs text-[#879189]">
                {statistic.note}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="membership-breakdown-title" className="mt-8">
        <div className="mb-4">
          <h2
            className="text-sm font-semibold text-[#34463c]"
            id="membership-breakdown-title"
          >
            Membership by location
          </h2>
          <p className="mt-1 text-xs text-[#879189]">
            Member totals within your accessible reporting scope and selected filters.
          </p>
        </div>
        <div
          className={`grid gap-4 ${
            isLocalChurchUser ? "xl:grid-cols-1" : "xl:grid-cols-2"
          }`}
        >
          {!isLocalChurchUser && (
            <ReportChart title="Members by region" rows={membersByRegion} />
          )}
          <ReportChart
            title="Members by local church"
            rows={membersByChurch}
          />
          <ReportChart
            title="Members by Church Position"
            rows={churchPositionBreakdown}
          />
        </div>
      </section>

      <section aria-labelledby="demographics-title" className="mt-8">
        <div className="mb-4">
          <h2
            className="text-sm font-semibold text-[#34463c]"
            id="demographics-title"
          >
            Demographic reports
          </h2>
          <p className="mt-1 text-xs text-[#879189]">
            Distribution of members by age, gender, family, and employment.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <ReportChart title="Age group" rows={ageBreakdown} />
          <ReportChart title="Gender" rows={genderBreakdown} />
          <ReportChart
            title="Marital status"
            rows={maritalStatusBreakdown}
          />
          <ReportChart
            title="Employment status"
            rows={workStatusBreakdown}
          />
          <ReportChart title="Work area" rows={workAreaBreakdown} />
        </div>
      </section>

      <footer className="mt-9 border-t border-[#e6eae4] pt-5 text-xs text-[#929b94]">
        Church Network Administration
        <span className="mx-2 text-[#c2c9c3]">/</span>
        Report totals use member join dates and the current sample records.
      </footer>
    </main>
  );
}
