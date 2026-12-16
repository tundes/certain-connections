"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon, type IconName } from "./components/icons";
import {
  getUserScope,
  getMemberChurchPositions,
  churchPositionOptions,
  newcomerStages,
  useChurchNetwork,
  userCanAccessEvent,
  userCanAccessLocation,
  type Member,
  type ChurchPosition,
  type Region,
  type LocalChurch,
} from "./members/member-store";

type Preset = "all-time" | "this-year" | "last-12-months" | "custom";
type CountRow = { label: string; count: number };
type TrendSeries = { name: string; color: string; values: number[] };
type Period = { key: string; label: string };

const chartColors = ["#4b8066", "#d4a759", "#6475a1", "#b87366"];
const ageGroups = ["Under 18", "18–29", "30–44", "45–59", "60+", "Not specified"];
const genderGroups = [
  "Female",
  "Male",
  "Non-binary",
  "Prefer not to say",
  "Not specified",
];
const maritalGroups = [
  "Single",
  "Married",
  "Separated",
  "Divorced",
  "Widowed",
  "Not specified",
];

function getTodayString() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(value: string) {
  if (!value) return "Not recorded";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function isInDateRange(value: string, startDate: string, endDate: string) {
  return Boolean(
    value && (!startDate || value >= startDate) && (!endDate || value <= endDate),
  );
}

function getDateRange(preset: Exclude<Preset, "custom" | "all-time">) {
  const today = new Date();
  const endDate = getTodayString();
  if (preset === "this-year") {
    return { startDate: `${today.getFullYear()}-01-01`, endDate };
  }
  const start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
  return {
    startDate: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-01`,
    endDate,
  };
}

function getMemberLocation(
  member: Member,
  regions: Region[],
  churches: LocalChurch[],
) {
  const region = regions.find((item) => item.name === member.region);
  const church = churches.find(
    (item) =>
      item.name === member.localChurch && item.regionId === region?.id,
  );
  return region && church ? { region, church } : null;
}

function getAgeGroup(dateOfBirth: string) {
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  if (!year || !month || !day) return "Not specified";
  const now = new Date();
  let age = now.getFullYear() - year;
  if (
    now.getMonth() + 1 < month ||
    (now.getMonth() + 1 === month && now.getDate() < day)
  ) {
    age -= 1;
  }
  if (age < 0) return "Not specified";
  if (age < 18) return "Under 18";
  if (age < 30) return "18–29";
  if (age < 45) return "30–44";
  if (age < 60) return "45–59";
  return "60+";
}

function countBy(
  items: Member[],
  getLabel: (item: Member) => string,
  labels: string[],
): CountRow[] {
  const counts = new Map(labels.map((label) => [label, 0]));
  for (const item of items) {
    const label = getLabel(item).trim() || "Not specified";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts].map(([label, count]) => ({ label, count }));
}

function buildPeriods(
  dateValues: string[],
  startDate: string,
  endDate: string,
) {
  const today = getTodayString();
  const validDates = dateValues.filter(Boolean).sort();
  const firstDate = startDate || validDates[0] || today;
  const lastDate = endDate || today;
  if (firstDate > lastDate) return { periods: [] as Period[], monthly: true };
  const start = new Date(`${firstDate}T00:00:00`);
  const end = new Date(`${lastDate}T00:00:00`);
  const monthSpan =
    (end.getFullYear() - start.getFullYear()) * 12 +
    end.getMonth() -
    start.getMonth();
  const monthly = monthSpan <= 18;
  const cursor = monthly
    ? new Date(start.getFullYear(), start.getMonth(), 1)
    : new Date(start.getFullYear(), 0, 1);
  const periods: Period[] = [];
  for (let index = 0; cursor <= end && index < 60; index += 1) {
    const year = cursor.getFullYear();
    const month = String(cursor.getMonth() + 1).padStart(2, "0");
    periods.push({
      key: monthly ? `${year}-${month}` : String(year),
      label: monthly
        ? new Intl.DateTimeFormat("en-US", {
            month: "short",
            year: "2-digit",
          }).format(cursor)
        : String(year),
    });
    if (monthly) cursor.setMonth(cursor.getMonth() + 1);
    else cursor.setFullYear(cursor.getFullYear() + 1);
  }
  return { periods, monthly };
}

function datePeriodKey(value: string, monthly: boolean) {
  if (!value) return "";
  return monthly ? value.slice(0, 7) : value.slice(0, 4);
}

function sumByPeriod<T>(
  records: T[],
  getDate: (record: T) => string,
  getValue: (record: T) => number,
  periods: Period[],
  monthly: boolean,
) {
  const values = new Map(periods.map((period) => [period.key, 0]));
  for (const record of records) {
    const key = datePeriodKey(getDate(record), monthly);
    if (values.has(key)) {
      values.set(key, (values.get(key) ?? 0) + getValue(record));
    }
  }
  return periods.map((period) => values.get(period.key) ?? 0);
}

function BarChart({
  title,
  rows,
  unit,
  emptyMessage = "No records for this selection.",
}: {
  title: string;
  rows: CountRow[];
  unit: string;
  emptyMessage?: string;
}) {
  const maxValue = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
      <h2 className="text-sm font-semibold text-[#304137]">{title}</h2>
      {rows.length ? (
        <div className="mt-5 space-y-4">
          {rows.map((row, index) => (
            <div
              className="grid grid-cols-[minmax(90px,0.9fr)_minmax(70px,1.8fr)_36px] items-center gap-3"
              key={row.label}
            >
              <span
                className="truncate text-xs text-[#68756d]"
                title={row.label}
              >
                {row.label}
              </span>
              <div
                aria-label={`${row.label}: ${row.count} ${unit}`}
                aria-valuemax={maxValue}
                aria-valuemin={0}
                aria-valuenow={row.count}
                className="h-2.5 overflow-hidden rounded-full bg-[#edf0ec]"
                role="progressbar"
              >
                <div
                  className="h-full rounded-full transition-[width]"
                  style={{
                    width: `${row.count ? Math.max((row.count / maxValue) * 100, 2) : 0}%`,
                    backgroundColor: chartColors[index % chartColors.length],
                  }}
                />
              </div>
              <span className="text-right text-xs font-semibold tabular-nums text-[#43534a]">
                {row.count}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-xs text-[#879189]">{emptyMessage}</p>
      )}
    </section>
  );
}

function TrendChart({
  title,
  periods,
  series,
}: {
  title: string;
  periods: Period[];
  series: TrendSeries[];
}) {
  const width = 820;
  const height = 265;
  const padding = { top: 16, right: 24, bottom: 42, left: 36 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(
    1,
    ...series.flatMap((item) => item.values),
  );
  const x = (index: number) =>
    padding.left +
    (periods.length < 2
      ? plotWidth / 2
      : (index / (periods.length - 1)) * plotWidth);
  const y = (value: number) =>
    padding.top + plotHeight - (value / maxValue) * plotHeight;
  const labelStep = Math.max(1, Math.ceil(periods.length / 7));

  return (
    <section className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#304137]">{title}</h2>
          <p className="mt-1 text-xs text-[#879189]">
            Member joins and first visits over the selected period
          </p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {series.map((item) => (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] text-[#68756d]"
              key={item.name}
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
          ))}
        </div>
      </div>
      {periods.length ? (
        <svg
          aria-label={`${title}: ${series
            .map((item) => `${item.name} ${item.values.join(", ")}`)
            .join("; ")}`}
          className="mt-5 h-auto w-full overflow-visible"
          role="img"
          viewBox={`0 0 ${width} ${height}`}
        >
          {[0, 1, 2, 3].map((step) => {
            const value = (maxValue * step) / 3;
            const lineY = y(value);
            return (
              <g key={step}>
                <line
                  stroke="#edf0ec"
                  strokeDasharray="3 4"
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={lineY}
                  y2={lineY}
                />
                <text
                  fill="#879189"
                  fontSize="10"
                  textAnchor="end"
                  x={padding.left - 8}
                  y={lineY + 3}
                >
                  {Math.round(value)}
                </text>
              </g>
            );
          })}
          {series.map((item) => (
            <g key={item.name}>
              <polyline
                fill="none"
                points={item.values.map((value, index) => `${x(index)},${y(value)}`).join(" ")}
                stroke={item.color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
              />
              {item.values.map((value, index) => (
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  fill="white"
                  key={`${item.name}-${periods[index].key}`}
                  r="4"
                  stroke={item.color}
                  strokeWidth="2"
                />
              ))}
            </g>
          ))}
          {periods.map(
            (period, index) =>
              (index % labelStep === 0 || index === periods.length - 1) && (
                <text
                  fill="#879189"
                  fontSize="10"
                  key={period.key}
                  textAnchor="middle"
                  x={x(index)}
                  y={height - 13}
                >
                  {period.label}
                </text>
              ),
          )}
        </svg>
      ) : (
        <p className="py-12 text-center text-xs text-[#879189]">
          No records in the selected date range.
        </p>
      )}
    </section>
  );
}

function SummaryCard({
  label,
  value,
  note,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  note: string;
  icon: IconName;
  accent: string;
}) {
  return (
    <article className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium leading-5 text-[#718078]">
            {label}
          </p>
          <p className="mt-3 text-[30px] font-semibold leading-none tracking-[-0.04em] text-[#1d3328]">
            {value}
          </p>
        </div>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon className="size-5" name={icon} />
        </span>
      </div>
      <p className="mt-3 text-[11px] leading-5 text-[#879189]">{note}</p>
    </article>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-semibold tracking-[-0.02em] text-[#25392e]">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-5 text-[#879189]">{description}</p>
    </div>
  );
}

export default function Home() {
  const {
    currentUser,
    people,
    members,
    regions,
    localChurches,
    users,
    newcomers,
    followUps,
    outreachActivities,
    events,
    eventRegistrations,
  } = useChurchNetwork();
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState<ChurchPosition | "">("");
  const [datePreset, setDatePreset] = useState<Preset>("all-time");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const isNationalAdministrator =
    currentUser.role === "National Administrator";
  const isRegionalUser = Boolean(
    currentUser.role === "Regional Overseer" ||
      currentUser.role === "Regional Administrator",
  );
  const isLocalChurchUser =
    !isNationalAdministrator && !isRegionalUser;
  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const assignedRegion = regions.find(
    (region) => region.id === currentUser.regionId,
  );
  const assignedChurch = localChurches.find(
    (church) => church.id === currentUser.churchId,
  );
  const activeRegionId = isNationalAdministrator
    ? accessibleRegions.some((region) => region.id === regionFilter)
      ? regionFilter
      : ""
    : isRegionalUser
      ? assignedRegion?.id ?? ""
      : assignedChurch?.regionId ?? "";
  const validChurchFilter = accessibleChurches.some(
    (church) =>
      church.id === churchFilter &&
      (!activeRegionId || church.regionId === activeRegionId),
  )
    ? churchFilter
    : "";
  const activeChurchId = isLocalChurchUser
    ? assignedChurch?.id ?? ""
    : validChurchFilter;
  const invalidDateRange =
    Boolean(startDate && endDate) && startDate > endDate;
  const today = getTodayString();
  const peopleById = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [people],
  );
  const newcomerByPersonId = useMemo(
    () => new Map(newcomers.map((newcomer) => [newcomer.personId, newcomer])),
    [newcomers],
  );
  function locationMatches(regionId: string, churchId: string) {
    return (
      userCanAccessLocation(
        currentUser,
        regionId,
        churchId,
        regions,
        localChurches,
      ) &&
      (!activeRegionId || regionId === activeRegionId) &&
      (!activeChurchId || churchId === activeChurchId)
    );
  }

  const scopedMembers = members.filter((member) => {
    const location = getMemberLocation(member, regions, localChurches);
    if (location) {
      return locationMatches(location.region.id, location.church.id);
    }
    if (!member.linkedUserId || activeChurchId) return false;
    const memberRegion = regions.find(
      (region) => region.name === member.region,
    );
    if (isNationalAdministrator) {
      return (
        !activeRegionId ||
        memberRegion?.id === activeRegionId
      );
    }
    return Boolean(
      isRegionalUser &&
        currentUser.regionId &&
        memberRegion?.id === currentUser.regionId,
    );
  });
  const positionFilteredMembers = scopedMembers.filter(
    (member) =>
      !positionFilter ||
      getMemberChurchPositions(member).includes(positionFilter),
  );
  const scopedNewcomers = newcomers.filter((newcomer) =>
    locationMatches(newcomer.regionId, newcomer.churchId),
  );
  const periodNewcomers = scopedNewcomers.filter(
    (newcomer) =>
      !invalidDateRange &&
      isInDateRange(newcomer.firstVisitDate, startDate, endDate),
  );
  const firstTimeVisitors = periodNewcomers.filter(
    (newcomer) => newcomer.attendanceHistory.length <= 1,
  );
  const regularAttendees = periodNewcomers.filter(
    (newcomer) =>
      newcomer.attendanceHistory.length >= 3 ||
      newcomer.stage === "Attending Regularly",
  );
  const regularAttendeeIds = new Set(
    regularAttendees.map((newcomer) => newcomer.personId),
  );
  const returningVisitors = periodNewcomers.filter(
    (newcomer) =>
      newcomer.attendanceHistory.length > 1 &&
      !regularAttendeeIds.has(newcomer.personId),
  );
  const membershipProgression = periodNewcomers.filter(
    (newcomer) =>
      newcomer.interestedInMembership ||
      newcomer.membershipDecision === "pending" ||
      newcomer.stage === "Membership Process" ||
      newcomer.stage === "Interested in Membership",
  );
  const stoppedAttending = periodNewcomers.filter(
    (newcomer) =>
      newcomer.attendanceStatus === "stopped" ||
      newcomer.attendanceStatus === "withdrawn",
  );
  const stageRows = newcomerStages.map((stage) => ({
    label: stage,
    count: periodNewcomers.filter((newcomer) => newcomer.stage === stage)
      .length,
  }));
  const scopedFollowUps = followUps.filter((followUp) => {
    const newcomer = newcomerByPersonId.get(followUp.personId);
    return Boolean(
      newcomer && locationMatches(newcomer.regionId, newcomer.churchId),
    );
  });
  const periodFollowUps = scopedFollowUps.filter(
    (followUp) =>
      !invalidDateRange &&
      isInDateRange(followUp.dueDate, startDate, endDate),
  );
  const scheduledFollowUps = periodFollowUps.filter(
    (followUp) => followUp.status === "Scheduled",
  );
  const dueFollowUps = scheduledFollowUps.filter(
    (followUp) => followUp.dueDate <= today,
  );
  const overdueFollowUps = scheduledFollowUps.filter(
    (followUp) => followUp.dueDate < today,
  );
  const completedFollowUps = periodFollowUps.filter(
    (followUp) => followUp.status === "Completed",
  );
  const engagedCompletedFollowUps = completedFollowUps.filter((followUp) => {
    const newcomer = newcomerByPersonId.get(followUp.personId);
    return Boolean(
      newcomer &&
        newcomer.attendanceStatus === "active" &&
        (newcomer.attendanceHistory.length > 1 ||
          newcomer.membershipDecision === "approved"),
    );
  });
  const followUpSuccessRate = completedFollowUps.length
    ? Math.round(
        (engagedCompletedFollowUps.length / completedFollowUps.length) * 100,
      )
    : null;
  const workerCounts = new Map<
    string,
    { name: string; assigned: number; completed: number; overdue: number }
  >();
  for (const followUp of periodFollowUps) {
    const worker = users.find((user) => user.id === followUp.assignedToUserId);
    const workerId = followUp.assignedToUserId;
    const current = workerCounts.get(workerId) ?? {
      name: worker?.name ?? "Inactive or unknown worker",
      assigned: 0,
      completed: 0,
      overdue: 0,
    };
    current.assigned += 1;
    if (followUp.status === "Completed") current.completed += 1;
    if (
      followUp.status === "Scheduled" &&
      followUp.dueDate < today
    ) {
      current.overdue += 1;
    }
    workerCounts.set(workerId, current);
  }
  const workers = [...workerCounts.entries()]
    .map(([id, worker]) => ({ id, ...worker }))
    .sort((left, right) => right.assigned - left.assigned);
  const periodOutreach = outreachActivities.filter(
    (activity) =>
      !invalidDateRange &&
      locationMatches(activity.regionId, activity.churchId) &&
      isInDateRange(activity.activityDate, startDate, endDate),
  );
  const peopleReached = periodOutreach.reduce(
    (total, activity) => total + activity.peopleReached,
    0,
  );
  const outreachConverts = periodOutreach.reduce(
    (total, activity) => total + activity.newConverts,
    0,
  );
  const outreachConvertIds = new Set(
    periodOutreach.flatMap((activity) => activity.convertPersonIds),
  );
  const convertsWhoVisited = [...outreachConvertIds].filter((personId) => {
    const newcomer = newcomerByPersonId.get(personId);
    return Boolean(
      newcomer &&
        locationMatches(newcomer.regionId, newcomer.churchId) &&
        newcomer.attendanceHistory.length > 1,
    );
  }).length;
  const convertsProgressing = [...outreachConvertIds].filter((personId) => {
    const newcomer = newcomerByPersonId.get(personId);
    return Boolean(
      newcomer &&
        (newcomer.interestedInMembership ||
          newcomer.membershipDecision === "pending" ||
          newcomer.stage === "Interested in Membership" ||
          newcomer.stage === "Membership Process"),
    );
  }).length;
  const scopedEvents = events.filter(
    (event) =>
      userCanAccessEvent(currentUser, event, localChurches) &&
      (event.level === "National" ||
        (event.level === "Regional" &&
          (!activeRegionId || event.regionId === activeRegionId)) ||
        (event.level === "Local Church" &&
          (!activeRegionId || event.regionId === activeRegionId) &&
          (!activeChurchId || event.churchId === activeChurchId))),
  );
  const periodEvents = scopedEvents.filter(
    (event) =>
      !invalidDateRange &&
      isInDateRange(event.eventDate, startDate, endDate),
  );
  const periodEventIds = new Set(periodEvents.map((event) => event.id));
  const periodEventRegistrations = eventRegistrations.filter(
    (registration) =>
      !invalidDateRange &&
      periodEventIds.has(registration.eventId) &&
      locationMatches(registration.regionId, registration.churchId),
  );
  const validEventRegistrations = periodEventRegistrations.filter(
    (registration) => registration.status !== "Cancelled",
  );
  const actualEventAttendance = periodEventRegistrations.filter(
    (registration) => registration.status === "Attended",
  ).length;
  const conductedEvents = periodEvents.filter(
    (event) => event.status === "Completed",
  );
  const newcomersByReferralEvent = new Map<string, number>();
  for (const newcomer of periodNewcomers) {
    if (newcomer.referralEventId) {
      newcomersByReferralEvent.set(
        newcomer.referralEventId,
        (newcomersByReferralEvent.get(newcomer.referralEventId) ?? 0) + 1,
      );
    }
  }
  const eventPerformance = periodEvents
    .map((event) => {
      const registrations = periodEventRegistrations.filter(
        (registration) => registration.eventId === event.id,
      );
      const visitors = newcomersByReferralEvent.get(event.id) ?? 0;
      const conversions = scopedNewcomers.filter((newcomer) => {
        const person = peopleById.get(newcomer.personId);
        const conversionDate =
          newcomer.membershipDecisionDate || person?.joinedAt || "";
        return (
          (newcomer.referralEventId === event.id ||
            newcomer.eventIds.includes(event.id)) &&
          person?.recordStatus === "member" &&
          newcomer.membershipDecision === "approved" &&
          isInDateRange(conversionDate, startDate, endDate)
        );
      }).length;
      return {
        id: event.id,
        name: event.name,
        eventDate: event.eventDate,
        visitors,
        registrations: registrations.filter(
          (item) => item.status !== "Cancelled",
        ).length,
        attendance: registrations.filter(
          (item) => item.status === "Attended",
        ).length,
        conversions,
      };
    })
    .sort(
      (left, right) =>
        right.visitors - left.visitors ||
        right.conversions - left.conversions,
    );

  const minDateValues = [
    ...positionFilteredMembers.map((member) => member.joinedAt),
    ...scopedNewcomers.map((newcomer) => newcomer.firstVisitDate),
    ...periodOutreach.map((activity) => activity.activityDate),
    ...scopedFollowUps.map((followUp) => followUp.dueDate),
  ].filter(Boolean);
  const periodsResult = buildPeriods(minDateValues, startDate, endDate);
  const periods = periodsResult.periods;
  const monthly = periodsResult.monthly;
  const periodMemberJoins = positionFilteredMembers.filter(
    (member) =>
      !invalidDateRange &&
      isInDateRange(member.joinedAt, startDate, endDate),
  );
  const memberJoinCounts = sumByPeriod(
    periodMemberJoins,
    (member) => member.joinedAt,
    () => 1,
    periods,
    monthly,
  );
  const firstVisitCounts = sumByPeriod(
    firstTimeVisitors,
    (newcomer) => newcomer.firstVisitDate,
    () => 1,
    periods,
    monthly,
  );
  const cumulativeMemberJoins = memberJoinCounts.reduce<number[]>(
    (totals, value) => [...totals, (totals.at(-1) ?? 0) + value],
    [],
  );
  const trendSeries: TrendSeries[] = [
    { name: "New members", color: chartColors[0], values: memberJoinCounts },
    {
      name: "First-time visitors",
      color: chartColors[1],
      values: firstVisitCounts,
    },
  ];
  const growthSeries: TrendSeries[] = [
    {
      name: "Cumulative new members",
      color: chartColors[2],
      values: cumulativeMemberJoins,
    },
  ];
  const memberDistribution = positionFilteredMembers;
  const membershipLocationRows: CountRow[] = isLocalChurchUser
    ? []
    : activeChurchId
      ? [
          {
            label:
              localChurches.find((church) => church.id === activeChurchId)
                ?.name ?? "Selected church",
            count: memberDistribution.filter(
              (member) =>
                getMemberLocation(member, regions, localChurches)?.church.id ===
                activeChurchId,
            ).length,
          },
        ]
      : (activeRegionId
          ? accessibleChurches.filter(
              (church) => church.regionId === activeRegionId,
            )
          : accessibleRegions
        ).map((item) => {
          if ("overseer" in item) {
            return {
              label: item.name,
              count: memberDistribution.filter(
                (member) => member.region === item.name,
              ).length,
            };
          }
          return {
            label: item.name,
            count: memberDistribution.filter(
              (member) => member.localChurch === item.name,
            ).length,
          };
        });
  if (activeRegionId && !activeChurchId) {
    const regionName = regions.find(
      (region) => region.id === activeRegionId,
    )?.name;
    const unassignedChurchMembers = memberDistribution.filter(
      (member) => member.region === regionName && !member.localChurch,
    ).length;
    if (unassignedChurchMembers) {
      membershipLocationRows.push({
        label: "No local church assigned",
        count: unassignedChurchMembers,
      });
    }
  } else if (!activeRegionId) {
    const unassignedRegionMembers = memberDistribution.filter(
      (member) => !member.region,
    ).length;
    if (unassignedRegionMembers) {
      membershipLocationRows.push({
        label: "No region assigned",
        count: unassignedRegionMembers,
      });
    }
  }
  const membershipLocationTitle = activeRegionId
    ? "Members by local church"
    : "Members by region";
  const ageRows = countBy(
    memberDistribution,
    (member) => getAgeGroup(member.dateOfBirth),
    ageGroups,
  );
  const genderRows = countBy(
    memberDistribution,
    (member) => member.gender,
    genderGroups,
  );
  const maritalRows = countBy(
    memberDistribution,
    (member) => member.maritalStatus,
    maritalGroups,
  );
  const positionRows: CountRow[] = churchPositionOptions.map((position) => ({
    label: position,
    count: memberDistribution.filter((member) =>
      getMemberChurchPositions(member).includes(position),
    ).length,
  }));
  const growthRate = positionFilteredMembers.length
    ? ((periodMemberJoins.length / positionFilteredMembers.length) * 100).toFixed(1)
    : "0.0";
  const conversionRate = validEventRegistrations.length
    ? Math.round(
        (actualEventAttendance / validEventRegistrations.length) * 100,
      )
    : 0;
  const heading = isNationalAdministrator
    ? "National Overview"
    : isRegionalUser
      ? `Regional Overview – ${assignedRegion?.name ?? "Unassigned region"}`
      : `Church Overview – ${assignedChurch?.name ?? "Unassigned church"}`;
  const dateRangeLabel =
    datePreset === "all-time"
      ? "All time"
      : startDate && endDate
        ? `${formatDate(startDate)} – ${formatDate(endDate)}`
        : "Selected dates";

  function setPreset(value: string) {
    if (
      value !== "all-time" &&
      value !== "this-year" &&
      value !== "last-12-months" &&
      value !== "custom"
    ) {
      return;
    }
    setDatePreset(value);
    if (value === "all-time") {
      setStartDate("");
      setEndDate("");
    } else if (value !== "custom") {
      const range = getDateRange(value);
      setStartDate(range.startDate);
      setEndDate(range.endDate);
    }
  }

  const statistics: {
    label: string;
    value: string | number;
    note: string;
    icon: IconName;
    accent: string;
  }[] = [
    ...(isNationalAdministrator
      ? [
          {
            label: "Total regions",
            value: regions.length.toLocaleString(),
            note: "Across the national network",
            icon: "regions" as const,
            accent: "bg-[#f5efe2] text-[#9b7540]",
          },
          {
            label: "Total local churches",
            value: localChurches.length.toLocaleString(),
            note: "Across all regions",
            icon: "churches" as const,
            accent: "bg-[#edf0f7] text-[#6475a1]",
          },
        ]
      : isRegionalUser
        ? [
            {
              label: "Local churches in region",
              value: accessibleChurches.length.toLocaleString(),
              note: `In ${assignedRegion?.name ?? "your assigned region"}`,
              icon: "churches" as const,
              accent: "bg-[#edf0f7] text-[#6475a1]",
            },
          ]
        : []),
    {
      label: "Total registered members",
      value: positionFilteredMembers.length.toLocaleString(),
      note: "Current roster in this scope",
      icon: "members",
      accent: "bg-[#eaf2ec] text-[#3a705b]",
    },
    {
      label: "New members",
      value: periodMemberJoins.length.toLocaleString(),
      note: `${dateRangeLabel} · ${growthRate}% of current roster`,
      icon: "trend",
      accent: "bg-[#edf0f7] text-[#6475a1]",
    },
    {
      label: "First-time visitors",
      value: firstTimeVisitors.length.toLocaleString(),
      note: `${dateRangeLabel}`,
      icon: "members",
      accent: "bg-[#f5efe2] text-[#9b7540]",
    },
    {
      label: "Returning visitors",
      value: returningVisitors.length.toLocaleString(),
      note: `${dateRangeLabel}`,
      icon: "members",
      accent: "bg-[#f4edf1] text-[#8c6178]",
    },
    {
      label: "Overdue follow-ups",
      value: overdueFollowUps.length.toLocaleString(),
      note: "Scheduled before today",
      icon: "calendar",
      accent: "bg-[#f8ece8] text-[#a75b47]",
    },
    {
      label: "People reached",
      value: peopleReached.toLocaleString(),
      note: `${periodOutreach.length} outreach activities`,
      icon: "sparkles",
      accent: "bg-[#f5efe2] text-[#9b7540]",
    },
    {
      label: "Events conducted",
      value: conductedEvents.length.toLocaleString(),
      note: `${validEventRegistrations.length} registrations in period`,
      icon: "calendar",
      accent: "bg-[#edf0f7] text-[#6475a1]",
    },
    {
      label: "Actual event attendance",
      value: actualEventAttendance.toLocaleString(),
      note: `${conversionRate}% of non-cancelled registrations checked in`,
      icon: "calendar",
      accent: "bg-[#eaf2ec] text-[#3a705b]",
    },
  ];

  return (
    <main
      className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12"
      id="overview"
    >
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Dashboard analytics
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            {heading}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            Membership growth, people care, outreach and event engagement for
            your authorised scope.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e3e8e1] bg-white px-3.5 py-2 text-xs font-medium text-[#68756d] shadow-[0_1px_2px_rgba(27,48,37,0.03)]">
          <span className="size-1.5 rounded-full bg-[#d4a759]" />
          Sample dashboard data
        </div>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        Figures use shared sample records. Role preview applies scope filters;
        this is not authentication and data is not saved to a database.
      </div>

      <section
        aria-label="Dashboard filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {isNationalAdministrator && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Region
              </span>
              <select
                className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
                onChange={(event) => {
                  setRegionFilter(event.target.value);
                  setChurchFilter("");
                }}
                value={activeRegionId}
              >
                <option value="">All regions</option>
                {accessibleRegions.map((region) => (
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
                className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
                onChange={(event) => setChurchFilter(event.target.value)}
                value={activeChurchId}
              >
                <option value="">
                  {isRegionalUser
                    ? "All local churches in your region"
                    : "All local churches"}
                </option>
                {accessibleChurches
                  .filter(
                    (church) =>
                      !activeRegionId || church.regionId === activeRegionId,
                  )
                  .map((church) => (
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
              className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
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
              className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
              onChange={(event) => setPreset(event.target.value)}
              value={datePreset}
            >
              <option value="all-time">All time</option>
              <option value="this-year">This year</option>
              <option value="last-12-months">Last 12 months</option>
              <option value="custom">Custom range</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                From
              </span>
              <input
                className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
                max={endDate || undefined}
                onChange={(event) => {
                  setDatePreset("custom");
                  setStartDate(event.target.value);
                }}
                type="date"
                value={startDate}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                To
              </span>
              <input
                className="h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]"
                min={startDate || undefined}
                onChange={(event) => {
                  setDatePreset("custom");
                  setEndDate(event.target.value);
                }}
                type="date"
                value={endDate}
              />
            </label>
          </div>
        </div>
        {invalidDateRange && (
          <p className="mt-3 text-xs text-[#a34d3e]" role="alert">
            Start date must be on or before the end date.
          </p>
        )}
        <p className="mt-3 text-xs text-[#879189]">
          {isNationalAdministrator
            ? "National scope"
            : isRegionalUser
              ? `Restricted to ${assignedRegion?.name ?? "your assigned region"}`
              : `Restricted to ${assignedChurch?.name ?? "your assigned church"}`}
          {" · "}
          {dateRangeLabel}
        </p>
      </section>

      <section aria-label={`${heading} summary statistics`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#34463c]">
            Organisation at a glance
          </h2>
          <span className="text-xs text-[#8a948d]">Updates with filters</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((statistic) => (
            <SummaryCard key={statistic.label} {...statistic} />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          description="Compare new member registrations and first-time visitors throughout the selected period."
          title="Membership growth trends"
        />
        <div className="grid gap-5 xl:grid-cols-2">
          <TrendChart
            periods={periods}
            series={trendSeries}
            title="New members and first-time visitors"
          />
          <TrendChart
            periods={periods}
            series={growthSeries}
            title="Cumulative member additions"
          />
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          description="Member totals and demographics reflect the current roster in your selected role and location scope."
          title="Membership and demographics"
        />
        <div className="grid gap-5 xl:grid-cols-2">
          {!isLocalChurchUser && (
            <BarChart
              rows={membershipLocationRows}
              title={membershipLocationTitle}
              unit="members"
            />
          )}
          <BarChart
            rows={ageRows}
            title="Member age groups"
            unit="members"
          />
          <BarChart
            rows={genderRows}
            title="Member gender"
            unit="members"
          />
          <BarChart
            rows={maritalRows}
            title="Member marital status"
            unit="members"
          />
          <BarChart
            rows={positionRows}
            title="Members by church position"
            unit="members"
          />
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          description="Visitor activity, current follow-up stages, and progress toward membership."
          title="Newcomers and follow-up"
        />
        <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            ["Regular attendees", regularAttendees.length],
            ["Progressing to membership", membershipProgression.length],
            ["Stopped or withdrawn", stoppedAttending.length],
            ["Follow-ups due", dueFollowUps.length],
            ["Completed follow-ups", completedFollowUps.length],
          ].map(([label, value]) => (
            <article
              className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
              key={label}
            >
              <p className="text-xs font-medium leading-5 text-[#718078]">
                {label}
              </p>
              <p className="mt-3 text-2xl font-semibold leading-none text-[#1d3328]">
                {value}
              </p>
            </article>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <BarChart
            rows={stageRows}
            title="Newcomers by follow-up stage"
            unit="newcomers"
          />
          <section className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#304137]">
                  Follow-up performance
                </h2>
                <p className="mt-1 text-xs text-[#879189]">
                  {followUpSuccessRate === null
                    ? "No completed follow-ups in this period."
                    : `${engagedCompletedFollowUps.length} of ${completedFollowUps.length} completed follow-ups are linked to a newcomer with repeat attendance or approved membership.`}
                </p>
              </div>
              <span className="rounded-xl bg-[#edf3ed] px-3 py-2 text-lg font-semibold text-[#3d7054]">
                {followUpSuccessRate === null
                  ? "—"
                  : `${followUpSuccessRate}%`}
              </span>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-[#879189]">
              Engagement proxy, not a causal outcome: completed follow-ups
              linked to an active newcomer with repeat attendance or approved
              membership.
            </p>
            <h3 className="mt-6 border-t border-[#edf0ec] pt-4 text-xs font-semibold text-[#43534a]">
              Follow-ups by worker
            </h3>
            <div className="mt-3 space-y-2">
              {workers.length ? (
                workers.map((worker) => (
                  <div
                    className="grid grid-cols-[minmax(100px,1fr)_repeat(3,auto)] items-center gap-3 rounded-lg bg-[#f7f8f6] px-3 py-2.5 text-xs"
                    key={worker.id}
                  >
                    <span className="truncate font-medium text-[#43534a]">
                      {worker.name}
                    </span>
                    <span className="text-[#748078]">
                      {worker.assigned} assigned
                    </span>
                    <span className="text-[#3d7054]">
                      {worker.completed} completed
                    </span>
                    <span className="text-[#a75b47]">
                      {worker.overdue} overdue
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#879189]">
                  No follow-ups match this period and location.
                </p>
              )}
            </div>
          </section>
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          description="Compare outreach activity, community reach, newcomer visits, and membership progression."
          title="Evangelism outreach"
        />
        <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Outreach activities", periodOutreach.length],
            ["People reached", peopleReached],
            ["New converts", outreachConverts],
            ["Converts visiting church", convertsWhoVisited],
          ].map(([label, value]) => (
            <article
              className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
              key={label}
            >
              <p className="text-xs font-medium leading-5 text-[#718078]">
                {label}
              </p>
              <p className="mt-3 text-2xl font-semibold leading-none text-[#1d3328]">
                {value}
              </p>
              {label === "New converts" && (
                <p className="mt-2 text-[11px] text-[#879189]">
                  {convertsProgressing} progressing toward membership
                </p>
              )}
            </article>
          ))}
        </div>
        <BarChart
          rows={periodOutreach
            .map((activity) => ({
              label: activity.name,
              count: activity.peopleReached,
            }))
            .sort((left, right) => right.count - left.count)
            .slice(0, 8)}
          title="People reached by outreach activity"
          unit="people reached"
        />
      </section>

      <section className="mt-8">
        <SectionTitle
          description="Event activity, registration, actual attendance, visitors generated, and membership conversions attributed to events."
          title="Events analytics"
        />
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          {[
            ["Events conducted", conductedEvents.length],
            ["Registrations", validEventRegistrations.length],
            ["Actual attendance", actualEventAttendance],
          ].map(([label, value]) => (
            <article
              className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)]"
              key={label}
            >
              <p className="text-xs font-medium leading-5 text-[#718078]">
                {label}
              </p>
              <p className="mt-3 text-2xl font-semibold leading-none text-[#1d3328]">
                {value}
              </p>
            </article>
          ))}
        </div>
        <div className="overflow-x-auto rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)]">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-[#e8ebe6] bg-[#f7f8f6] text-[#748078]">
              <tr>
                {[
                  "Event",
                  "Date",
                  "Registrations",
                  "Attended",
                  "Visitors generated",
                  "Membership conversions",
                ].map((label) => (
                  <th className="px-4 py-3 font-medium" key={label}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0ec]">
              {eventPerformance.slice(0, 8).map((event) => (
                <tr className="text-[#536259]" key={event.id}>
                  <td className="px-4 py-3 font-medium text-[#304137]">
                    {event.name}
                  </td>
                  <td className="px-4 py-3">{formatDate(event.eventDate)}</td>
                  <td className="px-4 py-3">{event.registrations}</td>
                  <td className="px-4 py-3">{event.attendance}</td>
                  <td className="px-4 py-3">{event.visitors}</td>
                  <td className="px-4 py-3">{event.conversions}</td>
                </tr>
              ))}
              {!eventPerformance.length && (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-[#879189]"
                    colSpan={6}
                  >
                    No events match this period and location.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#304137]">
              Explore the connected modules
            </h2>
            <p className="mt-1 text-xs text-[#879189]">
              Open a module to manage the underlying sample records.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ["Members", "/members"],
              ["Newcomers", "/newcomers"],
              ["Follow-ups", "/follow-ups"],
              ["Outreach", "/outreach"],
              ["Events", "/events"],
            ].map(([label, href]) => (
              <Link
                className="rounded-xl border border-[#e1e7e1] px-3 py-2 text-xs font-medium text-[#3d7054] transition hover:bg-[#f4f7f3]"
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-9 border-t border-[#e6eae4] pt-5 text-xs text-[#929b94]">
        Dashboard Analytics · Shared sample records · {heading}
      </footer>
    </main>
  );
}
