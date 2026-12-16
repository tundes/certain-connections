"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../components/icons";
import {
  getUserScope,
  OutreachManagementError,
  useChurchNetwork,
  userCanAccessLocation,
  type OutreachActivity,
  type OutreachActivityInput,
  type OutreachConvertInput,
  type ChurchEvent,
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
  todayString,
  fieldClassName,
} from "./shared";

type ActivityDraft = {
  name: string;
  activityDate: string;
  location: string;
  regionId: string;
  churchId: string;
  participantUserIds: string[];
  eventId: string;
  peopleReached: string;
  newConverts: string;
  agreedFollowUps: string;
};

function getActivityDraft(
  activity: OutreachActivity | undefined,
  regions: ReturnType<typeof useChurchNetwork>["regions"],
  churches: ReturnType<typeof useChurchNetwork>["localChurches"],
): ActivityDraft {
  const regionId = activity?.regionId ?? regions[0]?.id ?? "";
  const churchId =
    activity?.churchId ??
    churches.find((church) => church.regionId === regionId)?.id ??
    "";
  return {
    name: activity?.name ?? "",
    activityDate: activity?.activityDate ?? todayString(),
    location: activity?.location ?? "",
    regionId,
    churchId,
    participantUserIds: activity?.participantUserIds ?? [],
    eventId: activity?.eventId ?? "",
    peopleReached: String(activity?.peopleReached ?? 0),
    newConverts: String(activity?.newConverts ?? 0),
    agreedFollowUps: String(activity?.agreedFollowUps ?? 0),
  };
}

function OutreachActivityForm({
  activity,
  events,
  regions,
  churches,
  users,
  onSave,
  onCancel,
}: {
  activity?: OutreachActivity;
  events: ChurchEvent[];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  users: ReturnType<typeof useChurchNetwork>["users"];
  onSave: (input: OutreachActivityInput) => string | null;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(() =>
    getActivityDraft(activity, regions, churches),
  );
  const [error, setError] = useState("");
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
  const availableParticipants = users.filter(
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

  function setField<K extends keyof ActivityDraft>(
    field: K,
    value: ActivityDraft[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function toggleParticipant(userId: string, checked: boolean) {
    setValues((current) => ({
      ...current,
      participantUserIds: checked
        ? [...new Set([...current.participantUserIds, userId])]
        : current.participantUserIds.filter((id) => id !== userId),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = onSave({
      ...values,
      eventId: values.eventId || null,
      peopleReached: Number(values.peopleReached),
      newConverts: Number(values.newConverts),
      agreedFollowUps: Number(values.agreedFollowUps),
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
            Outreach name
          </span>
          <input
            autoFocus
            className={fieldClassName}
            onChange={(event) => setField("name", event.target.value)}
            required
            value={values.name}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Activity date
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("activityDate", event.target.value)}
            required
            type="date"
            value={values.activityDate}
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
              const churchId =
                churches.find((church) => church.regionId === nextRegionId)
                  ?.id ?? "";
              setField("regionId", nextRegionId);
              setField("churchId", churchId);
              setField("eventId", "");
              setField("participantUserIds", []);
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
              setField("churchId", event.target.value);
              setField("eventId", "");
              setField("participantUserIds", []);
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
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Outreach location
          </span>
          <input
            className={fieldClassName}
            onChange={(event) => setField("location", event.target.value)}
            placeholder="Venue, street or community location"
            required
            value={values.location}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Linked event
          </span>
          <select
            className={fieldClassName}
            onChange={(event) => setField("eventId", event.target.value)}
            value={values.eventId}
          >
            <option value="">Not linked to an event</option>
            {availableEvents.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} · {formatDate(event.eventDate)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            People reached
          </span>
          <input
            className={fieldClassName}
            min="0"
            onChange={(event) => setField("peopleReached", event.target.value)}
            required
            step="1"
            type="number"
            value={values.peopleReached}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            New converts
          </span>
          <input
            className={fieldClassName}
            min={activity?.convertPersonIds.length ?? 0}
            onChange={(event) => setField("newConverts", event.target.value)}
            required
            step="1"
            type="number"
            value={values.newConverts}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Agreed to follow-up
          </span>
          <input
            className={fieldClassName}
            min={activity?.followUpPersonIds.length ?? 0}
            onChange={(event) =>
              setField("agreedFollowUps", event.target.value)
            }
            required
            step="1"
            type="number"
            value={values.agreedFollowUps}
          />
        </label>
        <fieldset className="rounded-xl border border-[#edf0ec] p-4 sm:col-span-2">
          <legend className="px-1 text-xs font-medium text-[#58675e]">
            Participating team members
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {availableParticipants.map((user) => (
              <label
                className="flex items-start gap-2 text-xs text-[#536259]"
                key={user.id}
              >
                <input
                  checked={values.participantUserIds.includes(user.id)}
                  onChange={(event) =>
                    toggleParticipant(user.id, event.target.checked)
                  }
                  type="checkbox"
                />
                <span>
                  {user.name} · {user.role}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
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
          Save outreach
        </button>
      </div>
    </form>
  );
}

function ConvertForm({
  activity,
  users,
  regions,
  churches,
  onSave,
}: {
  activity: OutreachActivity;
  users: ReturnType<typeof useChurchNetwork>["users"];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  onSave: (input: OutreachConvertInput) => string | null;
}) {
  const availableAssignees = users.filter(
    (user) =>
      user.active &&
      userCanAccessLocation(
        user,
        activity.regionId,
        activity.churchId,
        regions,
        churches,
      ),
  );
  const [values, setValues] = useState<OutreachConvertInput>({
    firstName: "",
    lastName: "",
    email: "",
    telephone: "",
    followUpConsent: false,
    assignedToUserId: availableAssignees[0]?.id ?? null,
    followUpDate: todayString(),
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function setField<K extends keyof OutreachConvertInput>(
    field: K,
    value: OutreachConvertInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = onSave(values);
    if (message) {
      setError(message);
      setSuccess("");
      return;
    }
    setError("");
    setSuccess("Convert added to Newcomers and linked to this outreach.");
    setValues({
      firstName: "",
      lastName: "",
      email: "",
      telephone: "",
      followUpConsent: false,
      assignedToUserId: availableAssignees[0]?.id ?? null,
      followUpDate: todayString(),
    });
  }

  return (
    <form
      className="mt-6 rounded-xl border border-[#e8ebe6] bg-white p-4"
      onSubmit={handleSubmit}
    >
      <h3 className="text-sm font-semibold text-[#34463c]">
        Register an individual convert
      </h3>
      <p className="mt-1 text-xs text-[#879189]">
        The person is added once and linked to this outreach for follow-up.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            First name
          </span>
          <input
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
        {values.followUpConsent && (
          <>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Follow-up owner
              </span>
              <select
                className={fieldClassName}
                onChange={(event) =>
                  setField("assignedToUserId", event.target.value || null)
                }
                required
                value={values.assignedToUserId ?? ""}
              >
                {availableAssignees.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.role}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Follow-up date
              </span>
              <input
                className={fieldClassName}
                onChange={(event) => setField("followUpDate", event.target.value)}
                required
                type="date"
                value={values.followUpDate}
              />
            </label>
          </>
        )}
        <label className="flex items-center gap-2 text-sm text-[#536259] sm:col-span-2">
          <input
            checked={values.followUpConsent}
            onChange={(event) => {
              setField("followUpConsent", event.target.checked);
              if (!event.target.checked) {
                setField("assignedToUserId", null);
              } else {
                setField(
                  "assignedToUserId",
                  availableAssignees[0]?.id ?? null,
                );
              }
            }}
            type="checkbox"
          />
          This person agreed to receive follow-up
        </label>
      </div>
      {error && (
        <div className="mt-3">
          <ErrorNotice>{error}</ErrorNotice>
        </div>
      )}
      {success && (
        <p className="mt-3 text-xs text-[#3d7054]" role="status">
          {success}
        </p>
      )}
      <button
        className="mt-4 h-10 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white hover:bg-[#1f4533]"
        type="submit"
      >
        Add convert
      </button>
    </form>
  );
}

function OutreachDetails({
  activity,
  events,
  participants,
  converters,
  users,
  regions,
  churches,
  onClose,
  onEdit,
  onRegisterConvert,
}: {
  activity: OutreachActivity;
  events: ChurchEvent[];
  participants: string[];
  converters: { id: string; name: string; stage: string }[];
  users: ReturnType<typeof useChurchNetwork>["users"];
  regions: ReturnType<typeof useChurchNetwork>["regions"];
  churches: ReturnType<typeof useChurchNetwork>["localChurches"];
  onClose: () => void;
  onEdit: () => void;
  onRegisterConvert: (input: OutreachConvertInput) => string | null;
}) {
  const linkedEvent = events.find((event) => event.id === activity.eventId);
  return (
    <RecordDialog onClose={onClose} title="Outreach activity">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-[#25392e]">
              {activity.name}
            </h3>
            <p className="mt-1 text-xs text-[#879189]">
              {formatDate(activity.activityDate)} · {activity.location}
            </p>
            {linkedEvent && (
              <p className="mt-1 text-xs font-medium text-[#3d7054]">
                Linked event: {linkedEvent.name} ·{" "}
                {formatDate(linkedEvent.eventDate)}
              </p>
            )}
          </div>
          <button
            className="h-9 rounded-lg bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] hover:bg-[#e2ece2]"
            onClick={onEdit}
            type="button"
          >
            Edit activity
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["People reached", activity.peopleReached],
            ["New converts", activity.newConverts],
            ["Agreed to follow-up", activity.agreedFollowUps],
          ].map(([label, count]) => (
            <div className="rounded-xl bg-[#f7f8f5] p-4" key={label}>
              <p className="text-xs text-[#748078]">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-[#1d3328]">
                {count}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#edf0ec] bg-white p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#748078]">
              Participating team
            </h4>
            <p className="mt-2 text-sm text-[#304137]">
              {participants.length ? participants.join(", ") : "No team members listed"}
            </p>
          </div>
          <div className="rounded-xl border border-[#edf0ec] bg-white p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#748078]">
              Registered converts
            </h4>
            {converters.length ? (
              <ul className="mt-2 space-y-2">
                {converters.map((convert) => (
                  <li
                    className="flex items-center justify-between gap-2 text-sm text-[#304137]"
                    key={convert.id}
                  >
                    <span>{convert.name}</span>
                    <span className="text-[11px] text-[#879189]">
                      {convert.stage}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[#879189]">
                Individual converts have not been registered.
              </p>
            )}
          </div>
        </div>
        <ConvertForm
          activity={activity}
          churches={churches}
          onSave={onRegisterConvert}
          regions={regions}
          users={users}
        />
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

export default function OutreachDashboard() {
  const {
    outreachActivities,
    events,
    people,
    newcomers,
    users,
    regions,
    localChurches,
    currentUser,
    addOutreachActivity,
    updateOutreachActivity,
    registerOutreachConvert,
  } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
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

  const visibleActivities = outreachActivities
    .filter((activity) =>
      userCanAccessLocation(
        currentUser,
        activity.regionId,
        activity.churchId,
        regions,
        localChurches,
      ),
    )
    .filter((activity) => {
      const locationText =
        `${activity.name} ${activity.location}`.toLocaleLowerCase();
      return (
        locationText.includes(search.trim().toLocaleLowerCase()) &&
        (!activeRegionFilter || activity.regionId === activeRegionFilter) &&
        (!activeChurchFilter || activity.churchId === activeChurchFilter) &&
        (!startDate || activity.activityDate >= startDate) &&
        (!endDate || activity.activityDate <= endDate)
      );
    })
    .sort((left, right) =>
      right.activityDate.localeCompare(left.activityDate),
    );
  const selectedActivity = outreachActivities.find(
    (activity) => activity.id === viewingId,
  );
  const editingActivity = outreachActivities.find(
    (activity) => activity.id === editingId,
  );
  const totalReached = visibleActivities.reduce(
    (total, activity) => total + activity.peopleReached,
    0,
  );
  const totalConverts = visibleActivities.reduce(
    (total, activity) => total + activity.newConverts,
    0,
  );
  const totalFollowUps = visibleActivities.reduce(
    (total, activity) => total + activity.agreedFollowUps,
    0,
  );

  function handleSave(input: OutreachActivityInput) {
    try {
      if (editingActivity) {
        updateOutreachActivity(editingActivity.id, input);
      } else {
        addOutreachActivity(input);
      }
      setActionError("");
      setEditingId("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  function handleRegisterConvert(
    activityId: string,
    input: OutreachConvertInput,
  ) {
    try {
      registerOutreachConvert(activityId, input);
      setActionError("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  const addButton = (
    <button
      className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white shadow-[0_2px_5px_rgba(28,66,47,0.12)] transition hover:bg-[#1f4533]"
      onClick={() => setEditingId("new")}
      type="button"
    >
      <Icon className="size-[17px]" name="plus" />
      Add outreach
    </button>
  );

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <PageHeader
        action={addButton}
        description="Plan outreach activities, record community impact and connect individual converts with follow-up."
        eyebrow="Church network / People care"
        title="Evangelism outreach"
      />
      <SampleDataNotice />
      <p className="mb-4 text-xs text-[#748078]">
        Viewing {currentUser.name} · {currentUser.role}. Activities are limited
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
        <StatCard label="Outreach activities" value={visibleActivities.length} />
        <StatCard label="People reached" value={totalReached} />
        <StatCard label="New converts" value={totalConverts} />
        <StatCard label="Agreed to follow-up" value={totalFollowUps} />
      </div>
      <section className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5">
        <FilterSearch
          label="Search outreach activities"
          onChange={setSearch}
          placeholder="Search by outreach name or location"
          value={search}
        />
        {visibleActivities.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {visibleActivities.map((activity) => {
              const church = localChurches.find(
                (item) => item.id === activity.churchId,
              );
              const region = regions.find(
                (item) => item.id === activity.regionId,
              );
              const linkedConverts = activity.convertPersonIds.filter(
                (personId) =>
                  peopleById.has(personId) &&
                  newcomerByPersonId.has(personId),
              );
              return (
                <article
                  className="rounded-xl border border-[#edf0ec] p-4 sm:p-5"
                  key={activity.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#879189]">
                        {formatDate(activity.activityDate)}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-[#304137]">
                        {activity.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#748078]">
                        {activity.location} · {church?.name ?? "Church"} ·{" "}
                        {region?.name ?? "Region"}
                      </p>
                    </div>
                    <button
                      aria-label={`View ${activity.name}`}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#e1e7e1] text-[#536259] hover:bg-[#f7f8f5]"
                      onClick={() => setViewingId(activity.id)}
                      type="button"
                    >
                      <Icon className="size-4" name="eye" />
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f7f8f5] p-3 text-center">
                    {[
                      ["Reached", activity.peopleReached],
                      ["Converts", activity.newConverts],
                      ["Follow-up", activity.agreedFollowUps],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-lg font-semibold text-[#1d3328]">
                          {value}
                        </p>
                        <p className="text-[10px] text-[#879189]">{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#748078]">
                    <span>
                      {activity.participantUserIds.length} team members ·{" "}
                      {linkedConverts.length} linked converts
                    </span>
                    <button
                      className="font-medium text-[#3d7054] hover:text-[#234b37]"
                      onClick={() => setViewingId(activity.id)}
                      type="button"
                    >
                      View details
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#dce3db] px-5 py-12 text-center">
            <h2 className="text-sm font-semibold text-[#34463c]">
              No outreach activities found
            </h2>
            <p className="mt-1.5 text-sm text-[#879189]">
              Try different filters or add an outreach activity.
            </p>
          </div>
        )}
      </section>

      {editingId && (
        <RecordDialog
          onClose={() => setEditingId("")}
          title={editingActivity ? "Edit outreach activity" : "Add outreach activity"}
        >
          <OutreachActivityForm
            activity={editingActivity}
            churches={accessibleChurches}
            events={events}
            onCancel={() => setEditingId("")}
            onSave={handleSave}
            regions={accessibleRegions}
            users={users}
          />
        </RecordDialog>
      )}
      {selectedActivity && (
        <OutreachDetails
          activity={selectedActivity}
          churches={localChurches}
          events={events}
          converters={selectedActivity.convertPersonIds
            .map((personId) => {
              const person = peopleById.get(personId);
              const newcomer = newcomerByPersonId.get(personId);
              return person && newcomer
                ? {
                    id: person.id,
                    name: `${person.firstName} ${person.lastName}`,
                    stage: newcomer.stage,
                  }
                : null;
            })
            .filter(
              (
                item,
              ): item is {
                id: string;
                name: string;
                stage: NewcomerRecord["stage"];
              } => item !== null,
            )}
          onClose={() => setViewingId("")}
          onEdit={() => {
            setViewingId("");
            setEditingId(selectedActivity.id);
          }}
          onRegisterConvert={(input) =>
            handleRegisterConvert(selectedActivity.id, input)
          }
          participants={selectedActivity.participantUserIds.map(
            (userId) => users.find((user) => user.id === userId)?.name ?? userId,
          )}
          regions={regions}
          users={users}
        />
      )}
    </main>
  );
}
