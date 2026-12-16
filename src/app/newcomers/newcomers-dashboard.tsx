"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../components/icons";
import {
  canApproveMembership,
  getUserScope,
  newcomerStages,
  OutreachManagementError,
  useChurchNetwork,
  userCanAccessLocation,
  type AttendanceStatus,
  type ChurchEvent,
  type MembershipDecision,
  type MembershipRequirementStatus,
  type NewcomerInput,
  type NewcomerRecord,
  type NewcomerStage,
  type ReferralSource,
} from "../members/member-store";
import {
  DateLocationFilters,
  ErrorNotice,
  FilterSearch,
  formatDate,
  PageHeader,
  RecordDialog,
  SampleDataNotice,
  StatCard,
  StatusPill,
  todayString,
  fieldClassName,
} from "../outreach/shared";

const referralSources: ReferralSource[] = [
  "Personal invitation",
  "Friend / family",
  "Social media",
  "Website",
  "Evangelism outreach",
  "Church event",
  "Walk-in",
];

type NewcomerDraft = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  address: string;
  email: string;
  telephone: string;
  workArea: string;
  workStatus: string;
  regionId: string;
  churchId: string;
  firstVisitDate: string;
  referralSource: ReferralSource;
  invitedBy: string;
  invitedByMemberId: string;
  invitedByMode: "member" | "other";
  invitedBySearch: string;
  invitedByScope: "church" | "region";
  stage: NewcomerStage;
  attendanceStatus: AttendanceStatus;
  assignedToUserId: string;
  followUpConsent: boolean;
  outreachId: string | null;
  eventIds: string[];
  referralEventId: string;
};

function getDraft(
  newcomer: NewcomerRecord | undefined,
  person: ReturnType<typeof useChurchNetwork>["people"][number] | undefined,
  defaultRegionId: string,
  defaultChurchId: string,
  defaultAssignee: string,
  members: ReturnType<typeof useChurchNetwork>["members"],
): NewcomerDraft {
  return {
    firstName: person?.firstName ?? "",
    lastName: person?.lastName ?? "",
    dateOfBirth: person?.dateOfBirth ?? "",
    gender: person?.gender ?? "",
    maritalStatus: person?.maritalStatus ?? "",
    address: person?.address ?? "",
    email: person?.email ?? "",
    telephone: person?.telephone ?? "",
    workArea: person?.workArea ?? "",
    workStatus: person?.workStatus ?? "",
    regionId: newcomer?.regionId ?? defaultRegionId,
    churchId: newcomer?.churchId ?? defaultChurchId,
    firstVisitDate: newcomer?.firstVisitDate ?? todayString(),
    referralSource: newcomer?.referralSource ?? "Personal invitation",
    invitedBy: newcomer?.invitedBy ?? "",
    invitedByMemberId: newcomer?.invitedByMemberId ?? "",
    invitedByMode: newcomer?.invitedByMemberId
      ? "member"
      : newcomer?.invitedBy
        ? "other"
        : "member",
    invitedBySearch: getInvitedByName(newcomer, members),
    invitedByScope: "church",
    stage: newcomer?.stage ?? "First-time Visitor",
    attendanceStatus: newcomer?.attendanceStatus ?? "active",
    assignedToUserId: newcomer
      ? newcomer.assignedToUserId ?? ""
      : defaultAssignee,
    followUpConsent: newcomer?.followUpConsent ?? false,
    outreachId: newcomer?.outreachId ?? null,
    eventIds: newcomer?.eventIds ?? [],
    referralEventId: newcomer?.referralEventId ?? "",
  };
}

function getInvitedByName(
  newcomer: NewcomerRecord | undefined,
  members: ReturnType<typeof useChurchNetwork>["members"],
) {
  if (!newcomer) return "";
  if (newcomer.invitedByMemberId) {
    const member = members.find(
      (item) => item.id === newcomer.invitedByMemberId,
    );
    return member
      ? `${member.firstName} ${member.lastName}`
      : "Linked member";
  }
  return newcomer.invitedBy;
}

function NewcomerForm({
  newcomer,
  person,
  members,
  events,
  regions,
  churches,
  users,
  currentUserId,
  onSave,
  onCancel,
}: {
  newcomer?: NewcomerRecord;
  person?: ReturnType<typeof useChurchNetwork>["people"][number];
  members: ReturnType<typeof useChurchNetwork>["members"];
  events: ChurchEvent[];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  users: ReturnType<typeof useChurchNetwork>["users"];
  currentUserId: string;
  onSave: (input: NewcomerInput) => string | null;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(() =>
    getDraft(
      newcomer,
      person,
      regions[0]?.id ?? "",
      churches[0]?.id ?? "",
      currentUserId,
      members,
    ),
  );
  const [error, setError] = useState("");
  const [activeInviterIndex, setActiveInviterIndex] = useState(0);
  const availableChurches = churches.filter(
    (church) => church.regionId === values.regionId,
  );
  const availableEvents = events.filter(
    (event) =>
      event.level === "National" ||
      (event.level === "Regional" && event.regionId === values.regionId) ||
      (event.level === "Local Church" &&
        event.regionId === values.regionId &&
        event.churchId === values.churchId),
  );
  const availableUsers = users.filter(
    (user) =>
      user.active &&
      userCanAccessLocation(
        user,
        values.regionId,
        values.churchId,
        regions,
        churches,
      ),
  );
  const regionChurchCount = availableChurches.filter(
    (church) => church.regionId === values.regionId,
  ).length;
  const availableInviters = members.filter((member) => {
    const memberRegion = regions.find(
      (region) => region.name === member.region,
    );
    const memberChurch = churches.find(
      (church) =>
        church.name === member.localChurch &&
        church.regionId === memberRegion?.id,
    );
    return (
      memberRegion?.id === values.regionId &&
      memberChurch &&
      (values.invitedByScope === "region" ||
        memberChurch.id === values.churchId)
    );
  });
  const inviterQuery = values.invitedBySearch.trim().toLocaleLowerCase();
  const inviterResults =
    inviterQuery.length >= 2 && !values.invitedByMemberId
      ? availableInviters
          .filter((member) =>
            `${member.firstName} ${member.lastName}`
              .toLocaleLowerCase()
              .includes(inviterQuery),
          )
          .slice(0, 8)
      : [];
  const isInviterListOpen =
    values.invitedBySearch.trim().length >= 2 &&
    !values.invitedByMemberId;

  function chooseInviter(member: (typeof members)[number]) {
    setValues((current) => ({
      ...current,
      invitedByMemberId: member.id,
      invitedBy: "",
      invitedBySearch: `${member.firstName} ${member.lastName}`,
    }));
  }

  function setField<K extends keyof NewcomerDraft>(
    field: K,
    value: NewcomerDraft[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      values.invitedByMode === "member" &&
      values.invitedBySearch.trim() &&
      !values.invitedByMemberId
    ) {
      setError("Select a member from the search results or choose Someone else.");
      return;
    }
    const message = onSave({
      person: {
        firstName: values.firstName,
        lastName: values.lastName,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        maritalStatus: values.maritalStatus,
        address: values.address,
        email: values.email,
        telephone: values.telephone,
        workArea: values.workArea,
        workStatus: values.workStatus,
        churchRoles: person?.churchRoles ?? [],
      },
      firstVisitDate: values.firstVisitDate,
      regionId: values.regionId,
      churchId: values.churchId,
      referralSource: values.referralSource,
      invitedBy:
        values.invitedByMode === "other" ? values.invitedBy : "",
      invitedByMemberId:
        values.invitedByMode === "member"
          ? values.invitedByMemberId || null
          : null,
      stage: values.stage,
      attendanceStatus: values.attendanceStatus,
      assignedToUserId: values.assignedToUserId || null,
      followUpConsent: values.followUpConsent,
      outreachId: values.outreachId,
      eventIds: values.eventIds,
      referralEventId: values.referralEventId || null,
    });
    if (message) {
      setError(message);
      return;
    }
    onCancel();
  }

  return (
    <form className="px-5 pb-5 sm:px-7 sm:pb-7" onSubmit={handleSubmit}>
      <div className="grid gap-4 pt-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            First name
          </span>
          <input
            autoFocus
            className={fieldClassName}
            onChange={(event) => setField("firstName", event.target.value)}
            required
            value={values.firstName}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Last name
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("lastName", event.target.value)}
            required
            value={values.lastName}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Date of birth
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("dateOfBirth", event.target.value)}
            type="date"
            value={values.dateOfBirth}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Gender
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => setField("gender", event.target.value)}
            value={values.gender}
          >
            <option value="">Not provided</option>
            <option>Female</option>
            <option>Male</option>
            <option>Non-binary</option>
            <option>Prefer not to say</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Email
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("email", event.target.value)}
            type="email"
            value={values.email}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Telephone
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("telephone", event.target.value)}
            type="tel"
            value={values.telephone}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Address
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("address", event.target.value)}
            value={values.address}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Region
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => {
              const nextRegionId = event.target.value;
              const firstChurch = churches.find(
                (church) => church.regionId === nextRegionId,
              );
              setValues((current) => ({
                ...current,
                regionId: nextRegionId,
                churchId: firstChurch?.id ?? "",
                assignedToUserId: "",
                invitedByMemberId: "",
                invitedBySearch: "",
                invitedByScope: "church",
              }));
            }}
            required
            value={values.regionId}
          >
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
            onChange={(event) => {
              setValues((current) => ({
                ...current,
                churchId: event.target.value,
                assignedToUserId: "",
                invitedByMemberId: "",
                invitedBySearch: "",
                invitedByScope: "church",
              }));
            }}
            required
            value={values.churchId}
          >
            {availableChurches.map((church) => (
              <option key={church.id} value={church.id}>
                {church.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            First visit date
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("firstVisitDate", event.target.value)}
            required
            type="date"
            value={values.firstVisitDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            How they heard about the church
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("referralSource", event.target.value as ReferralSource)
            }
            value={values.referralSource}
          >
            {referralSources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Event that introduced them
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => {
              const referralEventId = event.target.value;
              setValues((current) => ({
                ...current,
                referralEventId,
                eventIds: referralEventId
                  ? [...new Set([...current.eventIds, referralEventId])]
                  : current.eventIds,
              }));
            }}
            value={values.referralEventId}
          >
            <option value="">Not linked to an event</option>
            {availableEvents.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} · {formatDate(event.eventDate)}
              </option>
            ))}
          </select>
        </label>
        {availableEvents.length > 0 && (
          <fieldset className="rounded-xl border border-[#edf0ec] p-4 sm:col-span-2">
            <legend className="px-1 text-xs font-medium text-[#58675e]">
              Events attended or linked
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {availableEvents.map((event) => (
                <label
                  className="flex items-start gap-2 text-xs text-[#536259]"
                  key={event.id}
                >
                  <input
                    checked={values.eventIds.includes(event.id)}
                    onChange={(change) =>
                      setValues((current) => ({
                        ...current,
                        eventIds: change.target.checked
                          ? [...new Set([...current.eventIds, event.id])]
                          : current.eventIds.filter((id) => id !== event.id),
                      }))
                    }
                    disabled={values.referralEventId === event.id}
                    type="checkbox"
                  />
                  <span>
                    {event.name} · {formatDate(event.eventDate)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="block sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Invited by
          </label>
          <select
            aria-label="Inviter type"
            className={fieldClassName}
            onChange={(event) => {
              const mode = event.target.value as "member" | "other";
              setValues((current) => ({
                ...current,
                invitedByMode: mode,
                invitedBy: "",
                invitedByMemberId: "",
                invitedBySearch: "",
                invitedByScope: "church",
              }));
            }}
            value={values.invitedByMode}
          >
            <option value="member">Church member</option>
            <option value="other">Someone else</option>
          </select>
          {values.invitedByMode === "member" ? (
            <div className="mt-2">
              <div className="flex flex-wrap gap-2">
                <input
                  aria-autocomplete="list"
                  aria-controls="inviter-search-results"
                  aria-activedescendant={
                    inviterResults[activeInviterIndex]
                      ? `inviter-option-${inviterResults[activeInviterIndex].id}`
                      : undefined
                  }
                  aria-expanded={isInviterListOpen}
                  aria-label="Search members by name"
                  className={`${fieldClassName} min-w-[220px] flex-1`}
                  onKeyDown={(event) => {
                    if (!inviterResults.length) return;
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setActiveInviterIndex((index) =>
                        Math.min(index + 1, inviterResults.length - 1),
                      );
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      setActiveInviterIndex((index) =>
                        Math.max(index - 1, 0),
                      );
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      chooseInviter(inviterResults[activeInviterIndex]);
                    }
                  }}
                  onChange={(event) => {
                    setActiveInviterIndex(0);
                    setValues((current) => ({
                      ...current,
                      invitedBySearch: event.target.value,
                      invitedByMemberId: "",
                    }));
                  }}
                  placeholder="Type at least 2 characters"
                  role="combobox"
                  value={values.invitedBySearch}
                />
                {regionChurchCount > 1 && (
                  <div className="flex rounded-xl border border-[#e1e7e1] p-1">
                    <button
                      aria-pressed={values.invitedByScope === "church"}
                      className={`rounded-lg px-3 text-xs font-medium ${
                        values.invitedByScope === "church"
                          ? "bg-[#edf3ed] text-[#3d7054]"
                          : "text-[#748078]"
                      }`}
                      onClick={() => setField("invitedByScope", "church")}
                      type="button"
                    >
                      This church
                    </button>
                    <button
                      aria-pressed={values.invitedByScope === "region"}
                      className={`rounded-lg px-3 text-xs font-medium ${
                        values.invitedByScope === "region"
                          ? "bg-[#edf3ed] text-[#3d7054]"
                          : "text-[#748078]"
                      }`}
                      onClick={() => setField("invitedByScope", "region")}
                      type="button"
                    >
                      Whole region
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#879189]">
                Search is limited to {values.invitedByScope === "church"
                  ? "this church"
                  : "churches in this region"}
                . Choose Someone else to enter a non-member&apos;s name.
              </p>
              {isInviterListOpen && (
                  <div
                    className="mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#e1e7e1] bg-white shadow-lg"
                    id="inviter-search-results"
                    role="listbox"
                  >
                    {inviterResults.length ? (
                      inviterResults.map((member) => (
                        <button
                          aria-selected={
                            inviterResults[activeInviterIndex]?.id === member.id
                          }
                          className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-[#f4f7f3]"
                          id={`inviter-option-${member.id}`}
                          key={member.id}
                          onClick={() => chooseInviter(member)}
                          onMouseEnter={() =>
                            setActiveInviterIndex(
                              inviterResults.findIndex(
                                (result) => result.id === member.id,
                              ),
                            )
                          }
                          role="option"
                          type="button"
                        >
                          <span className="font-medium text-[#304137]">
                            {member.firstName} {member.lastName}
                          </span>
                          <span className="text-xs text-[#879189]">
                            {member.localChurch}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-2.5 text-sm text-[#748078]">
                        No members match that search in this scope.
                      </p>
                    )}
                  </div>
                )}
              {values.invitedByMemberId && (
                <button
                  className="mt-1.5 text-xs font-medium text-[#3d7054] hover:underline"
                  onClick={() => {
                    setField("invitedByMemberId", "");
                    setField("invitedBySearch", "");
                  }}
                  type="button"
                >
                  Clear selected member
                </button>
              )}
            </div>
          ) : (
            <input
              aria-label="Inviter name"
              className={`${fieldClassName} mt-2`}
              onChange={(event) => setField("invitedBy", event.target.value)}
              placeholder="Enter inviter's name"
              value={values.invitedBy}
            />
          )}
        </div>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Follow-up owner
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("assignedToUserId", event.target.value)
            }
            value={values.assignedToUserId}
          >
            <option value="">Not assigned</option>
            {availableUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.role}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Newcomer stage
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("stage", event.target.value as NewcomerStage)
            }
            value={values.stage}
          >
            {newcomerStages.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Attendance status
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("attendanceStatus", event.target.value as AttendanceStatus)
            }
            value={values.attendanceStatus}
          >
            <option value="active">Attending</option>
            <option value="stopped">Stopped attending</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-[#536259] sm:col-span-2">
          <input
            checked={values.followUpConsent}
            onChange={(event) =>
              setField("followUpConsent", event.target.checked)
            }
            type="checkbox"
          />
          Agreed to receive follow-up
        </label>
      </div>
      {error && (
        <div className="mt-4">
          <ErrorNotice>{error}</ErrorNotice>
        </div>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#e8ebe6] pt-4 sm:flex-row sm:justify-end">
        <button
          className="h-10 rounded-xl px-4 text-sm font-medium text-[#65736c] hover:bg-[#eff2ed]"
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button
          className="h-10 rounded-xl bg-[#28543e] px-5 text-sm font-medium text-white hover:bg-[#1f4533]"
          type="submit"
        >
          Save newcomer
        </button>
      </div>
    </form>
  );
}

function NewcomerDetails({
  newcomer,
  person,
  members,
  events,
  users,
  regions,
  churches,
  currentUser,
  onClose,
  onEdit,
  onRecordAttendance,
  onSetAttendanceStatus,
  onExpressInterest,
  onUpdateRequirement,
  onRequestMembership,
  onDecision,
}: {
  newcomer: NewcomerRecord;
  person: ReturnType<typeof useChurchNetwork>["people"][number];
  members: ReturnType<typeof useChurchNetwork>["members"];
  events: ChurchEvent[];
  users: ReturnType<typeof useChurchNetwork>["users"];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  currentUser: ReturnType<typeof useChurchNetwork>["currentUser"];
  onClose: () => void;
  onEdit: () => void;
  onRecordAttendance: (date: string, note: string) => string | null;
  onSetAttendanceStatus: (status: AttendanceStatus) => string | null;
  onExpressInterest: () => string | null;
  onUpdateRequirement: (
    requirementId: string,
    status: MembershipRequirementStatus,
  ) => string | null;
  onRequestMembership: () => string | null;
  onDecision: (
    decision: Exclude<MembershipDecision, "not-requested" | "pending">,
    date: string,
    notes: string,
  ) => string | null;
}) {
  const [visitDate, setVisitDate] = useState(todayString());
  const [visitNote, setVisitNote] = useState("");
  const [decision, setDecision] = useState<
    Exclude<MembershipDecision, "not-requested" | "pending">
  >("approved");
  const [decisionDate, setDecisionDate] = useState(todayString());
  const [decisionNotes, setDecisionNotes] = useState(newcomer.membershipNotes);
  const [error, setError] = useState("");
  const region = regions.find((item) => item.id === newcomer.regionId);
  const church = churches.find((item) => item.id === newcomer.churchId);
  const invitedByName = getInvitedByName(newcomer, members) || "Not recorded";
  const referralEvent = events.find(
    (event) => event.id === newcomer.referralEventId,
  );
  const linkedEvents = events.filter((event) =>
    newcomer.eventIds.includes(event.id),
  );
  const assignee = users.find((item) => item.id === newcomer.assignedToUserId);
  const approver = users.find(
    (item) => item.id === newcomer.approvedByUserId,
  );
  const canApprove = canApproveMembership(
    currentUser,
    newcomer.regionId,
    newcomer.churchId,
    regions,
    churches,
  );
  const hasPendingRequirements = newcomer.requirements.some(
    (requirement) => requirement.status === "Pending",
  );

  function runAction(action: () => string | null) {
    const message = action();
    setError(message ?? "");
  }

  function handleAttendanceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runAction(() => onRecordAttendance(visitDate, visitNote));
    setVisitNote("");
  }

  function handleDecisionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runAction(() => onDecision(decision, decisionDate, decisionNotes));
  }

  return (
    <RecordDialog onClose={onClose} title="Newcomer record">
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[#25392e]">
              {person.firstName} {person.lastName}
            </h3>
            <p className="mt-1 text-xs text-[#879189]">{person.id}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill>{newcomer.stage}</StatusPill>
            <StatusPill>
              {newcomer.attendanceStatus === "active"
                ? "Attending"
                : newcomer.attendanceStatus === "stopped"
                  ? "Stopped attending"
                  : "Withdrawn"}
            </StatusPill>
            {person.recordStatus === "member" && <StatusPill>Member</StatusPill>}
          </div>
        </div>

        <dl className="grid gap-x-6 gap-y-4 rounded-xl border border-[#edf0ec] bg-white p-4 sm:grid-cols-2">
          {[
            ["Email", person.email || "Not provided"],
            ["Telephone", person.telephone || "Not provided"],
            ["Address", person.address || "Not provided"],
            ["Date of birth", person.dateOfBirth ? formatDate(person.dateOfBirth) : "Not provided"],
            ["Gender", person.gender || "Not provided"],
            ["Marital status", person.maritalStatus || "Not provided"],
            ["First visit", formatDate(newcomer.firstVisitDate)],
            ["Region", region?.name ?? "Unavailable"],
            ["Local church", church?.name ?? "Unavailable"],
            ["Referral source", newcomer.referralSource],
            [
              "Introduced at",
              referralEvent
                ? `${referralEvent.name} · ${formatDate(referralEvent.eventDate)}`
                : "Not linked to an event",
            ],
            [
              "Linked events",
              linkedEvents.length
                ? linkedEvents
                    .map(
                      (event) =>
                        `${event.name} · ${formatDate(event.eventDate)}`,
                    )
                    .join(", ")
                : "None",
            ],
            ["Invited by", invitedByName],
            ["Follow-up owner", assignee?.name ?? "Not assigned"],
            ["Visits recorded", newcomer.attendanceHistory.length],
            [
              "Membership decision",
              newcomer.membershipDecision.replace("-", " "),
            ],
            [
              "Approved on",
              newcomer.membershipDecision === "approved"
                ? `${formatDate(newcomer.membershipDecisionDate)} by ${approver?.name ?? "Unknown"}`
                : "Not approved",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-[#879189]">{label}</dt>
              <dd className="mt-1 text-sm font-medium text-[#304137]">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white hover:bg-[#1f4533]"
            onClick={onEdit}
            type="button"
          >
            <Icon className="size-4" name="edit" />
            Edit details
          </button>
          {newcomer.attendanceStatus !== "active" && (
            <button
              className="h-10 rounded-xl border border-[#e1e7e1] px-4 text-sm font-medium text-[#536259]"
              onClick={() => runAction(() => onSetAttendanceStatus("active"))}
              type="button"
            >
              Resume attending
            </button>
          )}
          {newcomer.attendanceStatus === "active" && (
            <>
              <button
                className="h-10 rounded-xl border border-[#e1e7e1] px-4 text-sm font-medium text-[#536259]"
                onClick={() => runAction(() => onSetAttendanceStatus("stopped"))}
                type="button"
              >
                Mark stopped
              </button>
              <button
                className="h-10 rounded-xl border border-[#e1e7e1] px-4 text-sm font-medium text-[#a34d3e]"
                onClick={() => runAction(() => onSetAttendanceStatus("withdrawn"))}
                type="button"
              >
                Withdraw
              </button>
            </>
          )}
        </div>

        <section className="mt-7 border-t border-[#e8ebe6] pt-5">
          <h3 className="text-sm font-semibold text-[#34463c]">
            Attendance history
          </h3>
          <ol className="mt-3 space-y-3">
            {newcomer.attendanceHistory.map((visit) => (
              <li
                className="rounded-xl border border-[#edf0ec] bg-white px-4 py-3"
                key={visit.id}
              >
                <p className="text-xs font-medium text-[#34463c]">
                  {formatDate(visit.date)}
                </p>
                <p className="mt-1 text-xs text-[#748078]">
                  {visit.note || "Visit recorded"}
                </p>
              </li>
            ))}
          </ol>
          <form
            className="mt-4 grid gap-3 rounded-xl bg-[#f7f8f5] p-4 sm:grid-cols-[170px_1fr_auto]"
            onSubmit={handleAttendanceSubmit}
          >
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Visit date
              </span>
              <input
                className={fieldClassName}
                onChange={(event) => setVisitDate(event.target.value)}
                required
                type="date"
                value={visitDate}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Visit note
              </span>
              <input
                className={fieldClassName}
                onChange={(event) => setVisitNote(event.target.value)}
                placeholder="Service, event or other attendance"
                value={visitNote}
              />
            </label>
            <button
              className="mt-auto h-11 rounded-xl border border-[#d7e2d7] bg-white px-3 text-xs font-medium text-[#3d7054]"
              type="submit"
            >
              Record visit
            </button>
          </form>
        </section>

        <section className="mt-7 border-t border-[#e8ebe6] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#34463c]">
                Membership progression
              </h3>
              <p className="mt-1 text-xs text-[#879189]">
                Requirements for {church?.name ?? "this church"}
              </p>
            </div>
            {!newcomer.interestedInMembership &&
              person.recordStatus !== "member" && (
                <button
                  className="h-9 rounded-xl border border-[#d7e2d7] px-3 text-xs font-medium text-[#3d7054]"
                  onClick={() => runAction(onExpressInterest)}
                  type="button"
                >
                  Record membership interest
                </button>
              )}
          </div>
          <div className="mt-3 divide-y divide-[#edf0ec] rounded-xl border border-[#edf0ec] bg-white px-4">
            {newcomer.requirements.map((requirement) => (
              <label
                className="flex flex-col gap-2 py-3 text-sm text-[#536259] sm:flex-row sm:items-center sm:justify-between"
                key={requirement.id}
              >
                <span>{requirement.name}</span>
                <select
                  aria-label={`${requirement.name} status`}
                  className="h-9 rounded-lg border border-[#e1e7e1] bg-white px-2.5 text-xs"
                  onChange={(event) =>
                    runAction(() =>
                      onUpdateRequirement(
                        requirement.id,
                        event.target.value as MembershipRequirementStatus,
                      ),
                    )
                  }
                  value={requirement.status}
                >
                  <option>Completed</option>
                  <option>Pending</option>
                  <option>Not applicable</option>
                </select>
              </label>
            ))}
          </div>
          {newcomer.interestedInMembership &&
            newcomer.membershipDecision !== "pending" &&
            newcomer.membershipDecision !== "approved" && (
              <button
                className="mt-3 h-10 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white hover:bg-[#1f4533]"
                onClick={() => runAction(onRequestMembership)}
                type="button"
              >
                Start membership review
              </button>
            )}
          {newcomer.membershipDecision === "pending" && (
            <div className="mt-4 rounded-xl border border-[#e8ebe6] bg-white p-4">
              <h4 className="text-sm font-semibold text-[#34463c]">
                Membership request awaiting review
              </h4>
              {canApprove ? (
                <form
                  className="mt-3 grid gap-3 sm:grid-cols-2"
                  onSubmit={handleDecisionSubmit}
                >
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                      Decision
                    </span>
                    <select
                      className={fieldClassName}
                      onChange={(event) =>
                        setDecision(
                          event.target.value as Exclude<
                            MembershipDecision,
                            "not-requested" | "pending"
                          >,
                        )
                      }
                      value={decision}
                    >
                      <option value="approved">Approve</option>
                      <option value="deferred">Defer</option>
                      <option value="declined">Decline</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                      Decision date
                    </span>
                    <input
                      className={fieldClassName}
                      onChange={(event) => setDecisionDate(event.target.value)}
                      required
                      type="date"
                      value={decisionDate}
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                      Decision notes
                    </span>
                    <textarea
                      className={`${fieldClassName} h-auto min-h-20 py-3`}
                      onChange={(event) => setDecisionNotes(event.target.value)}
                      value={decisionNotes}
                    />
                  </label>
                  {decision === "approved" && hasPendingRequirements && (
                    <p className="text-xs text-[#a34d3e] sm:col-span-2">
                      Complete or mark not applicable all requirements before
                      approving.
                    </p>
                  )}
                  <button
                    className="h-10 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:justify-self-end"
                    disabled={decision === "approved" && hasPendingRequirements}
                    type="submit"
                  >
                    Record decision
                  </button>
                </form>
              ) : (
                <p className="mt-2 text-xs text-[#748078]">
                  An authorised church leader must record the decision.
                </p>
              )}
            </div>
          )}
          {person.recordStatus === "member" && (
            <p className="mt-3 rounded-xl bg-[#edf3ed] px-4 py-3 text-xs text-[#3d7054]">
              This same person record is now in Members. Membership date:{" "}
              {formatDate(person.joinedAt)}.
            </p>
          )}
        </section>
        {error && (
          <div className="mt-4">
            <ErrorNotice>{error}</ErrorNotice>
          </div>
        )}
        <div className="mt-6 flex justify-end border-t border-[#e8ebe6] pt-4">
          <button
            className="h-10 rounded-xl px-4 text-sm font-medium text-[#65736c] hover:bg-[#eff2ed]"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>
      </div>
    </RecordDialog>
  );
}

export default function NewcomersDashboard() {
  const {
    people,
    members,
    newcomers,
    events,
    regions,
    localChurches,
    users,
    currentUser,
    addNewcomer,
    updateNewcomer,
    recordAttendance,
    setAttendanceStatus,
    expressMembershipInterest,
    updateMembershipRequirement,
    requestMembership,
    decideMembership,
    outreachActivities,
  } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editingId, setEditingId] = useState("");
  const [viewingId, setViewingId] = useState("");
  const [actionError, setActionError] = useState("");

  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const assignedRegionId =
    currentUser.regionId ??
    localChurches.find((church) => church.id === currentUser.churchId)
      ?.regionId ??
    "";
  const activeRegionFilter =
    regionFilter &&
    !accessibleRegions.some((region) => region.id === regionFilter)
      ? assignedRegionId
      : regionFilter;
  const activeChurchFilter =
    churchFilter &&
    !accessibleChurches.some((church) => church.id === churchFilter)
      ? (currentUser.churchId ?? "")
      : churchFilter;
  const peopleById = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [people],
  );
  const newcomerByPersonId = useMemo(
    () => new Map(newcomers.map((newcomer) => [newcomer.personId, newcomer])),
    [newcomers],
  );

  const visibleNewcomers = newcomers
    .filter((newcomer) =>
      userCanAccessLocation(
        currentUser,
        newcomer.regionId,
        newcomer.churchId,
        regions,
        localChurches,
      ),
    )
    .filter((newcomer) => {
      const person = peopleById.get(newcomer.personId);
      if (!person) return false;
      const fullText =
        `${person.firstName} ${person.lastName} ${person.email} ${person.telephone}`.toLocaleLowerCase();
      return (
        fullText.includes(search.trim().toLocaleLowerCase()) &&
        (!activeRegionFilter || newcomer.regionId === activeRegionFilter) &&
        (!activeChurchFilter || newcomer.churchId === activeChurchFilter) &&
        (!startDate || newcomer.firstVisitDate >= startDate) &&
        (!endDate || newcomer.firstVisitDate <= endDate) &&
        (!stageFilter || newcomer.stage === stageFilter) &&
        (!statusFilter || newcomer.attendanceStatus === statusFilter)
      );
    });
  const selectedNewcomer = newcomerByPersonId.get(viewingId);
  const selectedPerson = selectedNewcomer
    ? peopleById.get(selectedNewcomer.personId)
    : undefined;
  const editingNewcomer = newcomerByPersonId.get(editingId);
  const editingPerson = editingNewcomer
    ? peopleById.get(editingNewcomer.personId)
    : undefined;
  const stageCounts = newcomerStages.map((stage) => ({
    stage,
    count: visibleNewcomers.filter((newcomer) => newcomer.stage === stage)
      .length,
  }));
  const firstTimeVisitors = visibleNewcomers.filter(
    (newcomer) => newcomer.attendanceHistory.length === 1,
  ).length;
  const returningVisitors = visibleNewcomers.filter(
    (newcomer) => newcomer.attendanceHistory.length === 2,
  ).length;
  const regularAttendees = visibleNewcomers.filter(
    (newcomer) =>
      newcomer.attendanceHistory.length >= 3 ||
      newcomer.stage === "Attending Regularly",
  ).length;
  const membershipConversions = visibleNewcomers.filter(
    (newcomer) => newcomer.membershipDecision === "approved",
  ).length;
  function handleSave(input: NewcomerInput) {
    try {
      if (editingNewcomer) {
        updateNewcomer(editingNewcomer.personId, input);
      } else {
        addNewcomer(input);
      }
      setActionError("");
      setEditingId("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  function runAction(action: () => void) {
    try {
      action();
      setActionError("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  function handleNewcomerAction(action: () => void) {
    const error = runAction(action);
    setActionError(error ?? "");
    return error;
  }

  const addButton = (
    <button
      className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white shadow-[0_2px_5px_rgba(28,66,47,0.12)] transition hover:bg-[#1f4533]"
      onClick={() => setEditingId("new")}
      type="button"
    >
      <Icon className="size-[17px]" name="plus" />
      Add newcomer
    </button>
  );

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <PageHeader
        action={addButton}
        description="Welcome visitors, maintain attendance history, and guide people through the membership process."
        eyebrow="Church network / People care"
        title="Newcomers"
      />
      <SampleDataNotice />
      <p className="mb-4 text-xs text-[#748078]">
        Viewing {currentUser.name} · {currentUser.role}. Records outside the
        assigned sample scope are hidden.
      </p>
      {actionError && (
        <div className="mb-4">
          <ErrorNotice>{actionError}</ErrorNotice>
        </div>
      )}
      <DateLocationFilters
        churchId={activeChurchFilter}
        churches={accessibleChurches}
        endDate={endDate}
        onChurchChange={setChurchFilter}
        onEndDateChange={setEndDate}
        onRegionChange={(value) => {
          setRegionFilter(value);
          setChurchFilter("");
        }}
        onStartDateChange={setStartDate}
        regionId={activeRegionFilter}
        regions={accessibleRegions}
        startDate={startDate}
      />
      <section aria-label="Newcomer overview">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="First-time visitors" value={firstTimeVisitors} />
          <StatCard label="Returning visitors" value={returningVisitors} />
          <StatCard label="Regular attendees" value={regularAttendees} />
          <StatCard
            label="Membership conversions"
            note="Approved and shown in Members"
            value={membershipConversions}
          />
        </div>
      </section>

      <section className="mt-7" aria-labelledby="stage-overview">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#34463c]" id="stage-overview">
            Newcomers by stage
          </h2>
          <span className="text-xs text-[#879189]">
            {visibleNewcomers.length} records
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {stageCounts.map(({ stage, count }) => (
            <button
              className="rounded-xl border border-[#e8ebe6] bg-white p-4 text-left transition hover:border-[#cbd9cc]"
              key={stage}
              onClick={() =>
                setStageFilter((current) => (current === stage ? "" : stage))
              }
              type="button"
            >
              <span className="text-xs font-medium text-[#718078]">{stage}</span>
              <span className="mt-2 block text-xl font-semibold text-[#1d3328]">
                {count}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section
        aria-label="Newcomer search and results"
        className="mt-7 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <FilterSearch
          label="Search newcomers by name or contact details"
          onChange={setSearch}
          placeholder="Search by name, email or telephone"
          value={search}
        />
        <div className="mb-4 flex flex-wrap gap-2">
          <select
            aria-label="Filter by newcomer stage"
            className="h-10 rounded-xl border border-[#e1e7e1] bg-white px-3 text-xs text-[#536259]"
            onChange={(event) => setStageFilter(event.target.value)}
            value={stageFilter}
          >
            <option value="">All stages</option>
            {newcomerStages.map((stage) => (
              <option key={stage}>{stage}</option>
            ))}
          </select>
          <select
            aria-label="Filter by attendance status"
            className="h-10 rounded-xl border border-[#e1e7e1] bg-white px-3 text-xs text-[#536259]"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="">All attendance statuses</option>
            <option value="active">Attending</option>
            <option value="stopped">Stopped attending</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
          {(search || stageFilter || statusFilter || startDate || endDate) && (
            <button
              className="h-10 rounded-xl px-3 text-xs font-medium text-[#3d7054]"
              onClick={() => {
                setSearch("");
                setStageFilter("");
                setStatusFilter("");
                setStartDate("");
                setEndDate("");
              }}
              type="button"
            >
              Clear search and dates
            </button>
          )}
        </div>
        {visibleNewcomers.length ? (
          <div className="space-y-3">
            {visibleNewcomers.map((newcomer) => {
              const person = peopleById.get(newcomer.personId);
              if (!person) return null;
              const church = localChurches.find(
                (item) => item.id === newcomer.churchId,
              );
              const assignee = users.find(
                (item) => item.id === newcomer.assignedToUserId,
              );
              const invitedByName = getInvitedByName(newcomer, members);
              const outreach = outreachActivities.find(
                (item) => item.id === newcomer.outreachId,
              );
              const referralEvent = events.find(
                (event) => event.id === newcomer.referralEventId,
              );
              const otherLinkedEvents = events.filter(
                (event) =>
                  newcomer.eventIds.includes(event.id) &&
                  event.id !== newcomer.referralEventId,
              );
              return (
                <article
                  className="rounded-xl border border-[#edf0ec] p-4 sm:p-5"
                  key={newcomer.personId}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#304137]">
                          {person.firstName} {person.lastName}
                        </h3>
                        <StatusPill>{newcomer.stage}</StatusPill>
                        {person.recordStatus === "member" && (
                          <StatusPill>Member</StatusPill>
                        )}
                      </div>
                      <p className="mt-1 break-all text-xs text-[#748078]">
                        {person.email || person.telephone || "No contact details"}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#879189]">
                        <span>{church?.name ?? "Church unavailable"}</span>
                        <span>First visit {formatDate(newcomer.firstVisitDate)}</span>
                        <span>{newcomer.attendanceHistory.length} visits</span>
                        <span>{assignee?.name ?? "Unassigned"}</span>
                        {invitedByName && <span>Invited by {invitedByName}</span>}
                        {referralEvent && (
                          <span>
                            Introduced at {referralEvent.name} ·{" "}
                            {formatDate(referralEvent.eventDate)}
                          </span>
                        )}
                        {outreach &&
                          outreach.eventId !== referralEvent?.id && (
                            <span>From {outreach.name}</span>
                          )}
                        {otherLinkedEvents.length > 0 && (
                          <span>
                            Linked events:{" "}
                            {otherLinkedEvents
                              .map((event) => event.name)
                              .join(", ")}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        className="h-9 rounded-lg border border-[#e1e7e1] px-3 text-xs font-medium text-[#536259] hover:bg-[#f7f8f5]"
                        onClick={() => setViewingId(newcomer.personId)}
                        type="button"
                      >
                        View
                      </button>
                      <button
                        className="h-9 rounded-lg bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] hover:bg-[#e2ece2]"
                        onClick={() => setEditingId(newcomer.personId)}
                        type="button"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#dce3db] px-5 py-12 text-center">
            <h3 className="text-sm font-semibold text-[#34463c]">
              No newcomers found
            </h3>
            <p className="mt-1.5 text-sm text-[#879189]">
              Try different filters or add a new visitor record.
            </p>
          </div>
        )}
      </section>

      {editingId && (
        <RecordDialog
          onClose={() => setEditingId("")}
          title={editingNewcomer ? "Edit newcomer" : "Add newcomer"}
        >
          <NewcomerForm
            churches={accessibleChurches}
            currentUserId={currentUser.id}
            events={events}
            members={members}
            newcomer={editingId !== "new" ? editingNewcomer : undefined}
            onCancel={() => setEditingId("")}
            onSave={handleSave}
            person={editingId !== "new" ? editingPerson : undefined}
            regions={accessibleRegions}
            users={users}
          />
        </RecordDialog>
      )}
      {selectedNewcomer && selectedPerson && (
        <NewcomerDetails
          churches={localChurches}
          currentUser={currentUser}
          events={events}
          members={members}
          newcomer={selectedNewcomer}
          onClose={() => setViewingId("")}
          onDecision={(decision, date, notes) =>
            handleNewcomerAction(() =>
              decideMembership(selectedNewcomer.personId, decision, date, notes),
            )
          }
          onEdit={() => {
            setViewingId("");
            setEditingId(selectedNewcomer.personId);
          }}
          onExpressInterest={() =>
            handleNewcomerAction(() =>
              expressMembershipInterest(selectedNewcomer.personId),
            )
          }
          onRecordAttendance={(date, note) =>
            handleNewcomerAction(() =>
              recordAttendance(selectedNewcomer.personId, date, note),
            )
          }
          onRequestMembership={() =>
            handleNewcomerAction(() =>
              requestMembership(selectedNewcomer.personId),
            )
          }
          onSetAttendanceStatus={(status) =>
            handleNewcomerAction(() =>
              setAttendanceStatus(selectedNewcomer.personId, status),
            )
          }
          onUpdateRequirement={(requirementId, status) =>
            handleNewcomerAction(() =>
              updateMembershipRequirement(
                selectedNewcomer.personId,
                requirementId,
                status,
              ),
            )
          }
          person={selectedPerson}
          regions={regions}
          users={users}
        />
      )}
      <footer className="mt-8 border-t border-[#e6eae4] pt-5 text-xs text-[#929b94]">
        Follow-ups and evangelism outreach are managed in{" "}
        <Link className="font-medium text-[#3d7054]" href="/follow-ups">
          Follow-ups
        </Link>{" "}
        and{" "}
        <Link className="font-medium text-[#3d7054]" href="/outreach">
          Evangelism Outreach
        </Link>
        .
      </footer>
    </main>
  );
}
