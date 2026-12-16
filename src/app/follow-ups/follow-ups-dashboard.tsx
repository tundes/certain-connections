"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../components/icons";
import {
  getUserScope,
  OutreachManagementError,
  useChurchNetwork,
  userCanAccessLocation,
  type FollowUpInput,
  type FollowUpRecord,
  type FollowUpStatus,
  type FollowUpType,
  type NewcomerRecord,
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

const followUpTypes: FollowUpType[] = [
  "Call",
  "Visit",
  "Message",
  "Conversation",
];
const followUpStatuses: FollowUpStatus[] = [
  "Scheduled",
  "Completed",
  "Cancelled",
];

type FollowUpDraft = {
  personId: string;
  assignedToUserId: string;
  dueDate: string;
  reminderDate: string;
  type: FollowUpType;
  status: FollowUpStatus;
  outcome: string;
  notes: string;
  nextAction: string;
  nextActionDate: string;
};

function getFollowUpDraft(
  followUp: FollowUpRecord | undefined,
  defaultPersonId: string,
  defaultAssigneeId: string,
): FollowUpDraft {
  return {
    personId: followUp?.personId ?? defaultPersonId,
    assignedToUserId: followUp?.assignedToUserId ?? defaultAssigneeId,
    dueDate: followUp?.dueDate ?? todayString(),
    reminderDate: followUp?.reminderDate ?? "",
    type: followUp?.type ?? "Call",
    status: followUp?.status ?? "Scheduled",
    outcome: followUp?.outcome ?? "",
    notes: followUp?.notes ?? "",
    nextAction: followUp?.nextAction ?? "",
    nextActionDate: followUp?.nextActionDate ?? "",
  };
}

function FollowUpForm({
  followUp,
  newcomers,
  peopleById,
  users,
  regions,
  churches,
  currentUserId,
  onSave,
  onCancel,
}: {
  followUp?: FollowUpRecord;
  newcomers: NewcomerRecord[];
  peopleById: Map<
    string,
    ReturnType<typeof useChurchNetwork>["people"][number]
  >;
  users: ReturnType<typeof useChurchNetwork>["users"];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  currentUserId: string;
  onSave: (input: FollowUpInput) => string | null;
  onCancel: () => void;
}) {
  const firstNewcomer = newcomers[0];
  const canAssignCurrentUser =
    firstNewcomer &&
    userCanAccessLocation(
      users.find((user) => user.id === currentUserId)!,
      firstNewcomer.regionId,
      firstNewcomer.churchId,
      regions,
      churches,
    );
  const [values, setValues] = useState(() =>
    getFollowUpDraft(
      followUp,
      firstNewcomer?.personId ?? "",
      canAssignCurrentUser ? currentUserId : "",
    ),
  );
  const [error, setError] = useState("");
  const selectedNewcomer = newcomers.find(
    (newcomer) => newcomer.personId === values.personId,
  );
  const selectedChurch = churches.find(
    (church) => church.id === selectedNewcomer?.churchId,
  );
  const availableAssignees = selectedNewcomer
    ? users.filter(
        (user) =>
          user.active &&
          userCanAccessLocation(
            user,
            selectedNewcomer.regionId,
            selectedNewcomer.churchId,
            regions,
            churches,
          ),
      )
    : [];

  function setField<K extends keyof FollowUpDraft>(
    field: K,
    value: FollowUpDraft[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = onSave({
      ...values,
      assignedToUserId: values.assignedToUserId,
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
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Newcomer
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => {
              const nextPersonId = event.target.value;
              setField("personId", nextPersonId);
              const nextNewcomer = newcomers.find(
                (record) => record.personId === nextPersonId,
              );
              const nextAssignee = users.find(
                (user) =>
                  user.id === currentUserId &&
                  user.active &&
                  nextNewcomer &&
                  userCanAccessLocation(
                    user,
                    nextNewcomer.regionId,
                    nextNewcomer.churchId,
                    regions,
                    churches,
                  ),
              );
              setField("assignedToUserId", nextAssignee?.id ?? "");
            }}
            required
            value={values.personId}
          >
            {newcomers.map((newcomer) => {
              const person = peopleById.get(newcomer.personId);
              const church = churches.find(
                (item) => item.id === newcomer.churchId,
              );
              return (
                <option key={newcomer.personId} value={newcomer.personId}>
                  {person ? `${person.firstName} ${person.lastName}` : "Visitor"} ·{" "}
                  {church?.name ?? "Church"}
                </option>
              );
            })}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Follow-up owner
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("assignedToUserId", event.target.value)
            }
            required
            value={values.assignedToUserId}
          >
            <option value="">Choose a team member</option>
            {availableAssignees.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.role}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Contact method
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("type", event.target.value as FollowUpType)
            }
            value={values.type}
          >
            {followUpTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Follow-up date
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("dueDate", event.target.value)}
            required
            type="date"
            value={values.dueDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Reminder date
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("reminderDate", event.target.value)}
            type="date"
            value={values.reminderDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Status
          </span>
          <select
            className={fieldClassName}
            onChange={(event) =>
              setField("status", event.target.value as FollowUpStatus)
            }
            value={values.status}
          >
            {followUpStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Outcome
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("outcome", event.target.value)}
            value={values.outcome}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Notes / conversation summary
          </span>
          <textarea
            className={`${fieldClassName} h-auto min-h-24 py-3`}
            onChange={(event) => setField("notes", event.target.value)}
            value={values.notes}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Next action
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("nextAction", event.target.value)}
            value={values.nextAction}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Next action date
          </span>
          <input
            className={fieldClassName}
            onChange={(event) =>
              setField("nextActionDate", event.target.value)
            }
            type="date"
            value={values.nextActionDate}
          />
        </label>
        {selectedChurch && (
          <p className="self-end text-xs text-[#879189]">
            Record is scoped to {selectedChurch.name}.
          </p>
        )}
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
          Save follow-up
        </button>
      </div>
    </form>
  );
}

function FollowUpDetails({
  followUp,
  personName,
  assigneeName,
  onClose,
  onEdit,
}: {
  followUp: FollowUpRecord;
  personName: string;
  assigneeName: string;
  onClose: () => void;
  onEdit: () => void;
}) {
  const followUpLabel =
    followUp.status === "Scheduled" && followUp.dueDate < todayString()
      ? "Overdue"
      : followUp.status === "Scheduled" &&
          followUp.dueDate === todayString()
        ? "Due today"
        : followUp.status;
  return (
    <RecordDialog onClose={onClose} title="Follow-up record">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[#25392e]">
              {personName}
            </h3>
            <p className="mt-1 text-xs text-[#879189]">
              {followUp.type} · {formatDate(followUp.dueDate)}
            </p>
          </div>
          <StatusPill>{followUpLabel}</StatusPill>
        </div>
        <dl className="mt-5 grid gap-4 rounded-xl border border-[#edf0ec] bg-white p-4 sm:grid-cols-2">
          {[
            ["Assigned to", assigneeName],
            ["Reminder date", formatDate(followUp.reminderDate)],
            ["Outcome", followUp.outcome || "Not recorded"],
            ["Notes", followUp.notes || "No notes"],
            ["Next action", followUp.nextAction || "None recorded"],
            ["Next action date", formatDate(followUp.nextActionDate)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-[#879189]">{label}</dt>
              <dd className="mt-1 text-sm text-[#304137]">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex justify-end gap-2 border-t border-[#e8ebe6] pt-4">
          <button
            className="h-10 rounded-xl px-4 text-sm font-medium text-[#65736c] hover:bg-[#eff2ed]"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
          <button
            className="h-10 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white hover:bg-[#1f4533]"
            onClick={onEdit}
            type="button"
          >
            Edit follow-up
          </button>
        </div>
      </div>
    </RecordDialog>
  );
}

export default function FollowUpsDashboard() {
  const {
    followUps,
    newcomers,
    people,
    users,
    regions,
    localChurches,
    currentUser,
    addFollowUp,
    updateFollowUp,
  } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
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

  const accessibleNewcomers = newcomers.filter((newcomer) =>
    userCanAccessLocation(
      currentUser,
      newcomer.regionId,
      newcomer.churchId,
      regions,
      localChurches,
    ),
  );
  const filteredFollowUps = followUps
    .filter((followUp) => {
      const newcomer = newcomerByPersonId.get(followUp.personId);
      const person = peopleById.get(followUp.personId);
      if (!newcomer || !person) return false;
      const fullText =
        `${person.firstName} ${person.lastName} ${followUp.notes} ${followUp.outcome}`.toLocaleLowerCase();
      return (
        accessibleNewcomers.some(
          (item) => item.personId === newcomer.personId,
        ) &&
        fullText.includes(search.trim().toLocaleLowerCase()) &&
        (!activeRegionFilter || newcomer.regionId === activeRegionFilter) &&
        (!activeChurchFilter || newcomer.churchId === activeChurchFilter) &&
        (!startDate || followUp.dueDate >= startDate) &&
        (!endDate || followUp.dueDate <= endDate) &&
        (!statusFilter || followUp.status === statusFilter) &&
        (!typeFilter || followUp.type === typeFilter)
      );
    })
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));
  const today = todayString();
  const scheduled = filteredFollowUps.filter(
    (followUp) => followUp.status === "Scheduled",
  );
  const overdue = scheduled.filter((followUp) => followUp.dueDate < today);
  const dueToday = scheduled.filter((followUp) => followUp.dueDate === today);
  const upcoming = scheduled.filter((followUp) => followUp.dueDate > today);
  const selectedFollowUp = followUps.find((item) => item.id === viewingId);
  const editingFollowUp = followUps.find((item) => item.id === editingId);
  const formNewcomers = accessibleNewcomers.filter(
    (newcomer) =>
      newcomer.attendanceStatus !== "withdrawn" &&
      (!activeRegionFilter || newcomer.regionId === activeRegionFilter) &&
      (!activeChurchFilter || newcomer.churchId === activeChurchFilter),
  );

  function handleSave(input: FollowUpInput) {
    try {
      if (editingFollowUp) {
        updateFollowUp(editingFollowUp.id, input);
      } else {
        addFollowUp(input);
      }
      setActionError("");
      setEditingId("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  const addButton = (
    <button
      className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white shadow-[0_2px_5px_rgba(28,66,47,0.12)] transition hover:bg-[#1f4533] disabled:cursor-not-allowed disabled:opacity-50"
      disabled={!formNewcomers.length}
      onClick={() => setEditingId("new")}
      type="button"
    >
      <Icon className="size-[17px]" name="plus" />
      Schedule follow-up
    </button>
  );

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <PageHeader
        action={addButton}
        description="Coordinate calls, visits, messages and conversations, with due dates, reminders and recorded outcomes."
        eyebrow="Church network / People care"
        title="Follow-ups"
      />
      <SampleDataNotice />
      <p className="mb-4 text-xs text-[#748078]">
        Viewing {currentUser.name} · {currentUser.role}. Follow-ups are limited
        to accessible churches.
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
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Follow-ups due today" value={dueToday.length} />
        <StatCard label="Overdue follow-ups" value={overdue.length} />
        <StatCard label="Upcoming follow-ups" value={upcoming.length} />
        <StatCard label="Completed interactions" value={filteredFollowUps.filter((item) => item.status === "Completed").length} />
      </div>
      <section className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5">
        <FilterSearch
          label="Search follow-ups and people"
          onChange={setSearch}
          placeholder="Search by person, notes or outcome"
          value={search}
        />
        <div className="mb-4 flex flex-wrap gap-2">
          <select
            aria-label="Filter by follow-up status"
            className="h-10 rounded-xl border border-[#e1e7e1] bg-white px-3 text-xs text-[#536259]"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="">All statuses</option>
            {followUpStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <select
            aria-label="Filter by contact method"
            className="h-10 rounded-xl border border-[#e1e7e1] bg-white px-3 text-xs text-[#536259]"
            onChange={(event) => setTypeFilter(event.target.value)}
            value={typeFilter}
          >
            <option value="">All contact methods</option>
            {followUpTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          {(search || statusFilter || typeFilter || startDate || endDate) && (
            <button
              className="h-10 rounded-xl px-3 text-xs font-medium text-[#3d7054]"
              onClick={() => {
                setSearch("");
                setStatusFilter("");
                setTypeFilter("");
                setStartDate("");
                setEndDate("");
              }}
              type="button"
            >
              Clear search and dates
            </button>
          )}
        </div>
        {filteredFollowUps.length ? (
          <div className="space-y-3">
            {filteredFollowUps.map((followUp) => {
              const newcomer = newcomerByPersonId.get(followUp.personId);
              const person = peopleById.get(followUp.personId);
              if (!newcomer || !person) return null;
              const church = localChurches.find(
                (item) => item.id === newcomer.churchId,
              );
              const assignee = users.find(
                (item) => item.id === followUp.assignedToUserId,
              );
              const stateLabel =
                followUp.status === "Scheduled" &&
                followUp.dueDate < today
                  ? "Overdue"
                  : followUp.status === "Scheduled" &&
                      followUp.dueDate === today
                    ? "Due today"
                    : followUp.status;
              return (
                <article
                  className="rounded-xl border border-[#edf0ec] p-4 sm:p-5"
                  key={followUp.id}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-[#304137]">
                          {person.firstName} {person.lastName}
                        </h2>
                        <StatusPill>{stateLabel}</StatusPill>
                      </div>
                      <p className="mt-1 text-xs text-[#748078]">
                        {followUp.type} · Due {formatDate(followUp.dueDate)}
                        {followUp.reminderDate &&
                          ` · Reminder ${formatDate(followUp.reminderDate)}`}
                      </p>
                      <p className="mt-2 text-xs text-[#879189]">
                        {church?.name ?? "Church unavailable"} ·{" "}
                        {assignee?.name ?? "Unassigned"}
                      </p>
                      {followUp.outcome && (
                        <p className="mt-2 text-xs text-[#536259]">
                          Outcome: {followUp.outcome}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        className="h-9 rounded-lg border border-[#e1e7e1] px-3 text-xs font-medium text-[#536259] hover:bg-[#f7f8f5]"
                        onClick={() => setViewingId(followUp.id)}
                        type="button"
                      >
                        View
                      </button>
                      <button
                        className="h-9 rounded-lg bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] hover:bg-[#e2ece2]"
                        onClick={() => setEditingId(followUp.id)}
                        type="button"
                      >
                        Edit / log
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#dce3db] px-5 py-12 text-center">
            <h2 className="text-sm font-semibold text-[#34463c]">
              No follow-ups found
            </h2>
            <p className="mt-1.5 text-sm text-[#879189]">
              Try different filters or schedule a follow-up for a newcomer.
            </p>
          </div>
        )}
      </section>

      {editingId && (
        <RecordDialog
          onClose={() => setEditingId("")}
          title={editingFollowUp ? "Edit / log follow-up" : "Schedule follow-up"}
        >
          <FollowUpForm
            churches={localChurches}
            currentUserId={currentUser.id}
            followUp={editingFollowUp}
            newcomers={formNewcomers}
            onCancel={() => setEditingId("")}
            onSave={handleSave}
            peopleById={peopleById}
            regions={regions}
            users={users}
          />
        </RecordDialog>
      )}
      {selectedFollowUp && (
        <FollowUpDetails
          assigneeName={
            users.find((user) => user.id === selectedFollowUp.assignedToUserId)
              ?.name ?? "Unassigned"
          }
          followUp={selectedFollowUp}
          onClose={() => setViewingId("")}
          onEdit={() => {
            setViewingId("");
            setEditingId(selectedFollowUp.id);
          }}
          personName={
            peopleById.has(selectedFollowUp.personId)
              ? `${peopleById.get(selectedFollowUp.personId)?.firstName} ${peopleById.get(selectedFollowUp.personId)?.lastName}`
              : "Unknown visitor"
          }
        />
      )}
    </main>
  );
}
