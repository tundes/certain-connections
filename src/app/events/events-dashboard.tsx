"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../components/icons";
import {
  eventCategories,
  getUserScope,
  OutreachManagementError,
  useChurchNetwork,
  userCanAccessLocation,
  userCanManageEvent,
  type AppUser,
  type ChurchEvent,
  type ChurchEventInput,
  type EventCategory,
  type EventLevel,
  type EventRegistration,
  type EventRegistrationInput,
  type EventRegistrantType,
  type LocalChurch,
  type Member,
  type Region,
} from "../members/member-store";
import {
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

type EventDraft = {
  name: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  level: EventLevel;
  category: EventCategory;
  regionId: string;
  churchId: string;
  organiserUserIds: string[];
  capacity: string;
};

function getEventDraft(
  event: ChurchEvent | undefined,
  currentUser: AppUser,
  regions: Region[],
  churches: LocalChurch[],
): EventDraft {
  const assignedChurch = churches.find(
    (church) => church.id === currentUser.churchId,
  );
  const regionId =
    event?.regionId ??
    currentUser.regionId ??
    assignedChurch?.regionId ??
    regions[0]?.id ??
    "";
  const level =
    event?.level ??
    (currentUser.regionId ? "Regional" : "Local Church");
  return {
    name: event?.name ?? "",
    description: event?.description ?? "",
    eventDate: event?.eventDate ?? "",
    startTime: event?.startTime ?? "10:00",
    endTime: event?.endTime ?? "11:00",
    venue: event?.venue ?? "",
    level,
    category: event?.category ?? "Other",
    regionId: level === "National" ? "" : regionId,
    churchId:
      event?.churchId ??
      (level === "Local Church"
        ? (currentUser.churchId ??
          churches.find((church) => church.regionId === regionId)?.id ??
          "")
        : ""),
    organiserUserIds: event?.organiserUserIds ?? [currentUser.id],
    capacity: event?.capacity === null ? "" : String(event?.capacity ?? ""),
  };
}

function EventForm({
  event,
  currentUser,
  regions,
  churches,
  users,
  onSave,
  onCancel,
}: {
  event?: ChurchEvent;
  currentUser: AppUser;
  regions: Region[];
  churches: LocalChurch[];
  users: AppUser[];
  onSave: (input: ChurchEventInput) => string | null;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(() =>
    getEventDraft(event, currentUser, regions, churches),
  );
  const [error, setError] = useState("");
  const allowedLevels: EventLevel[] =
    currentUser.role === "National Administrator"
      ? ["National", "Regional", "Local Church"]
      : currentUser.regionId
        ? ["Regional", "Local Church"]
        : ["Local Church"];
  const availableChurches = churches.filter(
    (church) => church.regionId === values.regionId,
  );
  const availableOrganisers = users.filter((user) => {
    if (!user.active) return false;
    if (values.level === "National") {
      return currentUser.role === "National Administrator";
    }
    if (!values.regionId) return false;
    if (values.level === "Regional") {
      return (
        user.regionId === values.regionId ||
        churches.some(
          (church) =>
            church.id === user.churchId &&
            church.regionId === values.regionId,
        )
      );
    }
    return Boolean(
      values.churchId &&
        userCanAccessLocation(
          user,
          values.regionId,
          values.churchId,
          regions,
          churches,
        ),
    );
  });

  function setField<K extends keyof EventDraft>(
    field: K,
    value: EventDraft[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function toggleOrganiser(userId: string, checked: boolean) {
    setValues((current) => ({
      ...current,
      organiserUserIds: checked
        ? [...new Set([...current.organiserUserIds, userId])]
        : current.organiserUserIds.filter((id) => id !== userId),
    }));
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const message = onSave({
      name: values.name,
      description: values.description,
      eventDate: values.eventDate,
      startTime: values.startTime,
      endTime: values.endTime,
      venue: values.venue,
      level: values.level,
      category: values.category,
      regionId: values.level === "National" ? null : values.regionId,
      churchId: values.level === "Local Church" ? values.churchId : null,
      organiserUserIds: values.organiserUserIds,
      capacity: values.capacity.trim() ? Number(values.capacity) : null,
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
            Event name
          </span>
          <input
            autoFocus
            className={fieldClassName}
            onChange={(formEvent) => setField("name", formEvent.target.value)}
            required
            value={values.name}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Description
          </span>
          <textarea
            className={`${fieldClassName} h-auto min-h-20 py-3`}
            onChange={(formEvent) =>
              setField("description", formEvent.target.value)
            }
            value={values.description}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Date
          </span>
          <input
            className={fieldClassName}
            onChange={(formEvent) =>
              setField("eventDate", formEvent.target.value)
            }
            required
            type="date"
            value={values.eventDate}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Category
          </span>
          <select
            className={fieldClassName}
            onChange={(formEvent) =>
              setField("category", formEvent.target.value as EventCategory)
            }
            value={values.category}
          >
            {eventCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Start time
          </span>
          <input
            className={fieldClassName}
            onChange={(formEvent) =>
              setField("startTime", formEvent.target.value)
            }
            required
            type="time"
            value={values.startTime}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            End time
          </span>
          <input
            className={fieldClassName}
            onChange={(formEvent) =>
              setField("endTime", formEvent.target.value)
            }
            required
            type="time"
            value={values.endTime}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Venue
          </span>
          <input
            className={fieldClassName}
            onChange={(formEvent) => setField("venue", formEvent.target.value)}
            required
            value={values.venue}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Event level
          </span>
          <select
            className={fieldClassName}
            onChange={(formEvent) => {
              const level = formEvent.target.value as EventLevel;
              setValues((current) => ({
                ...current,
                level,
                regionId:
                  level === "National"
                    ? ""
                    : current.regionId || regions[0]?.id || "",
                churchId:
                  level === "Local Church"
                    ? current.churchId ||
                      churches.find(
                        (church) =>
                          church.regionId === current.regionId,
                      )?.id ||
                      ""
                    : "",
              }));
            }}
            value={values.level}
          >
            {allowedLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
        {values.level !== "National" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Region
            </span>
            <select
              className={fieldClassName}
              onChange={(formEvent) => {
                const regionId = formEvent.target.value;
                setValues((current) => ({
                  ...current,
                  regionId,
                  churchId:
                    current.level === "Local Church"
                      ? churches.find((church) => church.regionId === regionId)
                          ?.id ?? ""
                      : "",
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
        )}
        {values.level === "Local Church" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Local church
            </span>
            <select
              className={fieldClassName}
              onChange={(formEvent) =>
                setField("churchId", formEvent.target.value)
              }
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
        )}
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Registration capacity
          </span>
          <input
            className={fieldClassName}
            min="1"
            onChange={(formEvent) =>
              setField("capacity", formEvent.target.value)
            }
            placeholder="Unlimited"
            step="1"
            type="number"
            value={values.capacity}
          />
        </label>
        <fieldset className="rounded-xl border border-[#edf0ec] p-4 sm:col-span-2">
          <legend className="px-1 text-xs font-medium text-[#58675e]">
            Event organisers
          </legend>
          {availableOrganisers.length ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {availableOrganisers.map((user) => (
                <label
                  className="flex items-start gap-2 text-xs text-[#536259]"
                  key={user.id}
                >
                  <input
                    checked={values.organiserUserIds.includes(user.id)}
                    onChange={(formEvent) =>
                      toggleOrganiser(user.id, formEvent.target.checked)
                    }
                    type="checkbox"
                  />
                  <span>
                    {user.name} · {user.role}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#879189]">
              No active organisers are available for this location.
            </p>
          )}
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
          Save event
        </button>
      </div>
    </form>
  );
}

function personLocation(
  person: Member,
  regions: Region[],
  churches: LocalChurch[],
) {
  const region = regions.find((item) => item.name === person.region);
  const church = churches.find(
    (item) =>
      item.name === person.localChurch && item.regionId === region?.id,
  );
  return region && church ? { region, church } : null;
}

function EventRegistrationForm({
  event,
  registration,
  people,
  regions,
  churches,
  lockedIdentity,
  onSave,
  onCancel,
}: {
  event: ChurchEvent;
  registration?: EventRegistration;
  people: Member[];
  regions: Region[];
  churches: LocalChurch[];
  lockedIdentity: boolean;
  onSave: (input: EventRegistrationInput) => string | null;
  onCancel: () => void;
}) {
  const existingPerson = registration?.personId
    ? people.find((person) => person.id === registration.personId)
    : undefined;
  const initialLocation = existingPerson
    ? personLocation(existingPerson, regions, churches)
    : undefined;
  const initialChurch =
    initialLocation?.church ??
    churches.find(
      (church) =>
        church.id === event.churchId ||
        (event.regionId && church.regionId === event.regionId),
    ) ??
    churches[0];
  const [registrantType, setRegistrantType] = useState<EventRegistrantType>(
    registration?.registrantType ?? "Visitor",
  );
  const [personId, setPersonId] = useState(registration?.personId ?? "");
  const [personSearch, setPersonSearch] = useState(
    existingPerson
      ? `${existingPerson.firstName} ${existingPerson.lastName}`
      : "",
  );
  const [firstName, setFirstName] = useState(
    registration?.firstName ?? "",
  );
  const [lastName, setLastName] = useState(registration?.lastName ?? "");
  const [email, setEmail] = useState(registration?.email ?? "");
  const [telephone, setTelephone] = useState(registration?.telephone ?? "");
  const [regionId, setRegionId] = useState(
    initialLocation?.region.id ?? event.regionId ?? initialChurch?.regionId ?? "",
  );
  const [churchId, setChurchId] = useState(
    initialLocation?.church.id ?? initialChurch?.id ?? "",
  );
  const [referredBy, setReferredBy] = useState(
    registration?.referredBy ?? "",
  );
  const [error, setError] = useState("");
  const allowedChurches = churches.filter(
    (church) =>
      (event.level === "National" || church.regionId === event.regionId) &&
      (event.level !== "Local Church" || church.id === event.churchId) &&
      (!regionId || church.regionId === regionId),
  );
  const matches = useMemo(() => {
    const query = personSearch.trim().toLocaleLowerCase();
    if (query.length < 2 || registrantType === "Visitor" || personId) {
      return [];
    }
    return people
      .filter(
        (person) =>
          person.recordStatus ===
            (registrantType === "Member" ? "member" : "newcomer") &&
          `${person.firstName} ${person.lastName} ${person.email} ${person.telephone}`
            .toLocaleLowerCase()
            .includes(query),
      )
      .slice(0, 8);
  }, [people, personId, personSearch, registrantType]);

  function choosePerson(person: Member) {
    const location = personLocation(person, regions, churches);
    if (!location) {
      setError("The selected person's church location is unavailable.");
      return;
    }
    setPersonId(person.id);
    setPersonSearch(`${person.firstName} ${person.lastName}`);
    setFirstName(person.firstName);
    setLastName(person.lastName);
    setEmail(person.email);
    setTelephone(person.telephone);
    setRegionId(location.region.id);
    setChurchId(location.church.id);
    setError("");
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const person = people.find((item) => item.id === personId);
    const selectedLocation = person
      ? personLocation(person, regions, churches)
      : undefined;
    if (personId && !person) {
      setError("Choose an existing person from the search results.");
      return;
    }
    if (person && !selectedLocation) {
      setError("The selected person's church location is unavailable.");
      return;
    }
    const message = onSave({
      eventId: event.id,
      personId: person?.id ?? null,
      firstName: person?.firstName ?? firstName,
      lastName: person?.lastName ?? lastName,
      email: person?.email ?? email,
      telephone: person?.telephone ?? telephone,
      regionId: selectedLocation?.region.id ?? regionId,
      churchId: selectedLocation?.church.id ?? churchId,
      registrantType,
      referredBy,
    });
    if (message) {
      setError(message);
      return;
    }
    onCancel();
  }

  const fixedLocation = event.level !== "National";
  const formRegionId = fixedLocation ? event.regionId ?? regionId : regionId;
  const locationRegion =
    regions.find((region) => region.id === formRegionId) ?? regions[0];

  return (
    <form className="px-5 pb-5 sm:px-7 sm:pb-7" onSubmit={handleSubmit}>
      <div className="rounded-xl bg-[#f3f6f1] p-4">
        <p className="text-sm font-semibold text-[#304137]">{event.name}</p>
        <p className="mt-1 text-xs text-[#748078]">
          {formatDate(event.eventDate)} · {event.venue}
        </p>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {!lockedIdentity && (
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
              Attendee type
            </span>
            <select
              className={fieldClassName}
              onChange={(formEvent) => {
                const type = formEvent.target.value as EventRegistrantType;
                setRegistrantType(type);
                setPersonId("");
                setPersonSearch("");
              }}
              value={registrantType}
            >
              <option value="Visitor">New visitor</option>
              <option value="Member">Existing member</option>
              <option value="Newcomer">Existing newcomer</option>
            </select>
          </label>
        )}
        {registrantType !== "Visitor" && (
          <div className="sm:col-span-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Existing person
              </span>
              <input
                className={fieldClassName}
                disabled={lockedIdentity || Boolean(personId)}
                onChange={(formEvent) => setPersonSearch(formEvent.target.value)}
                placeholder="Search by name, email or telephone"
                required={!personId}
                value={personSearch}
              />
            </label>
            {!lockedIdentity && matches.length > 0 && (
              <div className="mt-1 overflow-hidden rounded-xl border border-[#e1e7e1] bg-white shadow-lg">
                {matches.map((person) => (
                  <button
                    className="block w-full px-3 py-2.5 text-left text-sm text-[#304137] hover:bg-[#f4f7f3]"
                    key={person.id}
                    onClick={() => choosePerson(person)}
                    type="button"
                  >
                    {person.firstName} {person.lastName} ·{" "}
                    {person.recordStatus === "member" ? "Member" : "Newcomer"}
                  </button>
                ))}
              </div>
            )}
            {personId && (
              <p className="mt-2 text-xs text-[#3d7054]">
                Linked to the existing person record. This does not create a
                duplicate.
                {!lockedIdentity && (
                  <button
                    className="ml-2 font-medium underline"
                    onClick={() => {
                      setPersonId("");
                      setPersonSearch("");
                    }}
                    type="button"
                  >
                    Change
                  </button>
                )}
              </p>
            )}
          </div>
        )}
        {registrantType === "Visitor" && (
          <>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                First name
              </span>
              <input
                className={fieldClassName}
                onChange={(formEvent) => setFirstName(formEvent.target.value)}
                required
                value={firstName}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Last name
              </span>
              <input
                className={fieldClassName}
                onChange={(formEvent) => setLastName(formEvent.target.value)}
                required
                value={lastName}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Email
              </span>
              <input
                className={fieldClassName}
                onChange={(formEvent) => setEmail(formEvent.target.value)}
                type="email"
                value={email}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Telephone
              </span>
              <input
                className={fieldClassName}
                onChange={(formEvent) => setTelephone(formEvent.target.value)}
                type="tel"
                value={telephone}
              />
            </label>
          </>
        )}
        {(registrantType === "Visitor" || !personId) && (
          <>
            {event.level === "National" ? (
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                  Region
                </span>
                <select
                  className={fieldClassName}
                  onChange={(formEvent) => {
                    const nextRegion = formEvent.target.value;
                    setRegionId(nextRegion);
                    setChurchId(
                      churches.find((church) => church.regionId === nextRegion)
                        ?.id ?? "",
                    );
                  }}
                  required
                  value={regionId}
                >
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="rounded-xl bg-[#f7f8f5] p-3">
                <p className="text-xs font-medium text-[#58675e]">Region</p>
                <p className="mt-1 text-sm text-[#304137]">
                  {locationRegion?.name ?? "Unavailable"}
                </p>
              </div>
            )}
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Local church
              </span>
              <select
                className={fieldClassName}
                disabled={event.level === "Local Church"}
                onChange={(formEvent) => setChurchId(formEvent.target.value)}
                required
                value={churchId}
              >
                {allowedChurches.map((church) => (
                  <option key={church.id} value={church.id}>
                    {church.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
            Referred by
          </span>
          <input
            className={fieldClassName}
            onChange={(formEvent) => setReferredBy(formEvent.target.value)}
            value={referredBy}
          />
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
          Save registration
        </button>
      </div>
    </form>
  );
}

function csvCell(value: string | number) {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export default function EventsDashboard() {
  const {
    currentUser,
    events,
    eventRegistrations,
    people,
    newcomers,
    outreachActivities,
    regions,
    localChurches,
    users,
    addEvent,
    updateEvent,
    setEventStatus,
    registerForEvent,
    updateEventRegistration,
    setEventRegistrationAttended,
    cancelEventRegistration,
  } = useChurchNetwork();
  const [search, setSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const [churchFilter, setChurchFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editingEventId, setEditingEventId] = useState("");
  const [registeringEventId, setRegisteringEventId] = useState("");
  const [editingRegistrationId, setEditingRegistrationId] = useState("");
  const [viewingEventId, setViewingEventId] = useState("");
  const [attendeeSearch, setAttendeeSearch] = useState("");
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
    currentUser.role === "National Administrator"
      ? regionFilter
      : assignedRegionId;
  const activeChurchFilter =
    currentUser.churchId ??
    (accessibleChurches.some((church) => church.id === churchFilter)
      ? churchFilter
      : "");
  const invalidDateRange =
    Boolean(startDate && endDate) && startDate > endDate;
  const peopleById = useMemo(
    () => new Map(people.map((person) => [person.id, person])),
    [people],
  );
  const newcomersByPersonId = useMemo(
    () => new Map(newcomers.map((newcomer) => [newcomer.personId, newcomer])),
    [newcomers],
  );
  const eventById = useMemo(
    () => new Map(events.map((event) => [event.id, event])),
    [events],
  );

  const filteredEvents = events
    .filter((event) => {
      const locationMatches =
        event.level === "National" ||
        ((!activeRegionFilter || event.regionId === activeRegionFilter) &&
          (!activeChurchFilter ||
            event.level !== "Local Church" ||
            event.churchId === activeChurchFilter));
      const query = search.trim().toLocaleLowerCase();
      const searchMatches =
        `${event.name} ${event.description} ${event.venue}`
          .toLocaleLowerCase()
          .includes(query);
      return (
        locationMatches &&
        searchMatches &&
        (!startDate || event.eventDate >= startDate) &&
        (!endDate || event.eventDate <= endDate) &&
        !invalidDateRange
      );
    })
    .sort((left, right) => left.eventDate.localeCompare(right.eventDate));
  const filteredEventIds = new Set(filteredEvents.map((event) => event.id));
  const filteredRegistrations = eventRegistrations.filter((registration) => {
    const event = eventById.get(registration.eventId);
    return Boolean(
      event &&
        filteredEventIds.has(event.id) &&
        (!activeRegionFilter || registration.regionId === activeRegionFilter) &&
        (!activeChurchFilter || registration.churchId === activeChurchFilter),
    );
  });
  const activeRegistrationCount = filteredRegistrations.filter(
    (registration) =>
      registration.status === "Registered" ||
      registration.status === "Attended",
  ).length;
  const attendanceCount = filteredRegistrations.filter(
    (registration) => registration.status === "Attended",
  ).length;
  const visitorCount = newcomers.filter(
    (newcomer) =>
      newcomer.referralEventId &&
      filteredEventIds.has(newcomer.referralEventId) &&
      (!activeRegionFilter || newcomer.regionId === activeRegionFilter) &&
      (!activeChurchFilter || newcomer.churchId === activeChurchFilter),
  ).length;
  const conversions = newcomers.filter(
    (newcomer) =>
      peopleById.get(newcomer.personId)?.recordStatus === "member" &&
      newcomer.eventIds.some((eventId) => filteredEventIds.has(eventId)) &&
      (!activeRegionFilter || newcomer.regionId === activeRegionFilter) &&
      (!activeChurchFilter || newcomer.churchId === activeChurchFilter),
  ).length;
  const reachedThroughOutreach = outreachActivities
    .filter(
      (activity) =>
        activity.eventId &&
        filteredEventIds.has(activity.eventId) &&
        (!activeRegionFilter || activity.regionId === activeRegionFilter) &&
        (!activeChurchFilter || activity.churchId === activeChurchFilter) &&
        (!startDate || activity.activityDate >= startDate) &&
        (!endDate || activity.activityDate <= endDate),
    )
    .reduce((total, activity) => total + activity.peopleReached, 0);
  const selectedEvent = events.find((event) => event.id === viewingEventId);
  const selectedEventRegistrations = selectedEvent
    ? filteredRegistrations.filter(
        (registration) => registration.eventId === selectedEvent.id,
      )
    : [];
  const matchingEventRegistrations = selectedEventRegistrations.filter(
    (registration) =>
      `${registration.firstName} ${registration.lastName} ${registration.email} ${registration.telephone}`
        .toLocaleLowerCase()
        .includes(attendeeSearch.trim().toLocaleLowerCase()),
  );
  const editingEvent = events.find((event) => event.id === editingEventId);
  const registeringEvent = events.find(
    (event) => event.id === registeringEventId,
  );
  const editingRegistration = eventRegistrations.find(
    (registration) => registration.id === editingRegistrationId,
  );

  function handleSaveEvent(input: ChurchEventInput) {
    try {
      if (editingEvent) updateEvent(editingEvent.id, input);
      else addEvent(input);
      setActionError("");
      setEditingEventId("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  function handleSaveRegistration(
    registrationId: string,
    input: EventRegistrationInput,
  ) {
    try {
      if (registrationId) updateEventRegistration(registrationId, input);
      else registerForEvent(input);
      setActionError("");
      setRegisteringEventId("");
      setEditingRegistrationId("");
      setViewingEventId("");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  function runStoreAction(action: () => void) {
    try {
      action();
      setActionError("");
    } catch (error) {
      if (error instanceof OutreachManagementError) {
        setActionError(error.message);
        return;
      }
      throw error;
    }
  }

  function downloadCsv() {
    const headers = [
      "Event",
      "Event date",
      "Category",
      "Attendee",
      "Type",
      "Email",
      "Telephone",
      "Region",
      "Local church",
      "Referred by",
      "Status",
    ];
    const rows = filteredRegistrations.map((registration) => {
      const event = eventById.get(registration.eventId);
      const region = regions.find((item) => item.id === registration.regionId);
      const church = localChurches.find(
        (item) => item.id === registration.churchId,
      );
      return [
        event?.name ?? "",
        event?.eventDate ?? "",
        event?.category ?? "",
        `${registration.firstName} ${registration.lastName}`,
        registration.registrantType,
        registration.email,
        registration.telephone,
        region?.name ?? "",
        church?.name ?? "",
        registration.referredBy,
        registration.status,
      ];
    });
    const content = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "church-events-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const addEventButton = (
    <button
      className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#28543e] px-4 text-sm font-medium text-white shadow-[0_2px_5px_rgba(28,66,47,0.12)] transition hover:bg-[#1f4533]"
      onClick={() => setEditingEventId("new")}
      type="button"
    >
      <Icon className="size-[17px]" name="plus" />
      Add event
    </button>
  );

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <PageHeader
        action={addEventButton}
        description="Coordinate events, manage registrations and waiting lists, and track attendance and visitors."
        eyebrow="Church network / Gatherings"
        title="Events & registration"
      />
      <SampleDataNotice />
      <p className="mb-4 text-xs text-[#748078]">
        Viewing {currentUser.name} · {currentUser.role}. Event and attendee
        records are limited to your authorised scope.
      </p>
      {actionError && (
        <div className="mb-4">
          <ErrorNotice>{actionError}</ErrorNotice>
        </div>
      )}
      <section
        aria-label="Event filters"
        className="mb-5 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {currentUser.role === "National Administrator" && (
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
                value={regionFilter}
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
          {currentUser.churchId === null && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#58675e]">
                Local church
              </span>
              <select
                className={fieldClassName}
                onChange={(event) => setChurchFilter(event.target.value)}
                value={activeChurchFilter}
              >
                <option value="">All accessible churches</option>
                {accessibleChurches
                  .filter(
                    (church) =>
                      !activeRegionFilter ||
                      church.regionId === activeRegionFilter,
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
              From date
            </span>
            <input
              className={fieldClassName}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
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
              onChange={(event) => setEndDate(event.target.value)}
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
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Events" value={filteredEvents.length} />
        <StatCard
          label="Active registrations"
          value={activeRegistrationCount}
          note={`${filteredRegistrations.filter((item) => item.status === "Waitlisted").length} waitlisted`}
        />
        <StatCard label="Actual attendance" value={attendanceCount} />
        <StatCard label="Visitors generated" value={visitorCount} />
        <StatCard
          label="Membership conversions"
          value={conversions}
          note={`${reachedThroughOutreach} people reached through linked outreach`}
        />
      </div>
      <section className="rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <FilterSearch
            label="Search events"
            onChange={setSearch}
            placeholder="Search by name, venue or description"
            value={search}
          />
          <button
            className="h-10 rounded-xl border border-[#dfe6de] px-4 text-xs font-medium text-[#3d7054] hover:bg-[#f4f7f3] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!filteredRegistrations.length}
            onClick={downloadCsv}
            type="button"
          >
            Export filtered CSV
          </button>
        </div>
        {filteredEvents.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredEvents.map((event) => {
              const registrations = filteredRegistrations.filter(
                (registration) => registration.eventId === event.id,
              );
              const attended = registrations.filter(
                (registration) => registration.status === "Attended",
              ).length;
              const active = registrations.filter(
                (registration) =>
                  registration.status === "Registered" ||
                  registration.status === "Attended",
              ).length;
              const waitlisted = registrations.filter(
                (registration) => registration.status === "Waitlisted",
              ).length;
              const region = regions.find(
                (item) => item.id === event.regionId,
              );
              const church = localChurches.find(
                (item) => item.id === event.churchId,
              );
              const outreach = outreachActivities.filter(
                (activity) => activity.eventId === event.id,
              );
              const canManage = userCanManageEvent(currentUser, event);
              return (
                <article
                  className="rounded-xl border border-[#edf0ec] p-4 sm:p-5"
                  key={event.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[#879189]">
                        {formatDate(event.eventDate)} · {event.startTime}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-[#304137]">
                        {event.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#748078]">
                        {event.category} · {event.level}
                        {region ? ` · ${region.name}` : ""}
                        {church ? ` · ${church.name}` : ""}
                      </p>
                    </div>
                    <StatusPill>{event.status}</StatusPill>
                  </div>
                  <p className="mt-3 text-sm text-[#68766e]">
                    {event.venue}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f7f8f5] p-3 text-center">
                    {[
                      ["Registered", active],
                      ["Attended", attended],
                      ["Waitlist", waitlisted],
                    ].map(([label, count]) => (
                      <div key={label}>
                        <p className="text-lg font-semibold text-[#1d3328]">
                          {count}
                          {label === "Registered" && event.capacity !== null
                            ? ` / ${event.capacity}`
                            : ""}
                        </p>
                        <p className="text-[10px] text-[#879189]">{label}</p>
                      </div>
                    ))}
                  </div>
                  {outreach.length > 0 && (
                    <p className="mt-3 text-xs text-[#748078]">
                      Linked outreach:{" "}
                      {outreach.reduce(
                        (total, activity) => total + activity.peopleReached,
                        0,
                      )}{" "}
                      reached ·{" "}
                      {outreach.reduce(
                        (total, activity) => total + activity.newConverts,
                        0,
                      )}{" "}
                      converts
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className="h-9 rounded-lg border border-[#e1e7e1] px-3 text-xs font-medium text-[#536259] hover:bg-[#f7f8f5]"
                      onClick={() => {
                        setAttendeeSearch("");
                        setViewingEventId(event.id);
                      }}
                      type="button"
                    >
                      Attendees & report
                    </button>
                    {event.status === "Upcoming" && (
                      <button
                        className="h-9 rounded-lg bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] hover:bg-[#e2ece2]"
                        onClick={() => {
                          setEditingRegistrationId("");
                          setRegisteringEventId(event.id);
                        }}
                        type="button"
                      >
                        Register attendee
                      </button>
                    )}
                    {canManage && event.status !== "Cancelled" && (
                      <button
                        className="h-9 rounded-lg px-3 text-xs font-medium text-[#536259] hover:bg-[#f7f8f5]"
                        onClick={() => setEditingEventId(event.id)}
                        type="button"
                      >
                        Edit event
                      </button>
                    )}
                    {canManage && event.status === "Upcoming" && (
                      <>
                        <button
                          className="h-9 rounded-lg px-3 text-xs font-medium text-[#536259] hover:bg-[#f7f8f5]"
                          onClick={() =>
                            runStoreAction(() =>
                              setEventStatus(event.id, "Completed"),
                            )
                          }
                          type="button"
                        >
                          Mark completed
                        </button>
                        <button
                          className="h-9 rounded-lg px-3 text-xs font-medium text-[#a34d3e] hover:bg-[#fff3f1]"
                          onClick={() =>
                            runStoreAction(() =>
                              setEventStatus(event.id, "Cancelled"),
                            )
                          }
                          type="button"
                        >
                          Cancel event
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#dce3db] px-5 py-12 text-center">
            <h2 className="text-sm font-semibold text-[#34463c]">
              No events found
            </h2>
            <p className="mt-1.5 text-sm text-[#879189]">
              Try different filters or add an event in your authorised scope.
            </p>
          </div>
        )}
      </section>
      <section className="mt-6 rounded-2xl border border-[#e8ebe6] bg-white p-4 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#304137]">
            Event performance
          </h2>
          <p className="mt-1 text-xs text-[#879189]">
            Visitors, repeat attendance, outreach reach and membership
            conversions for the selected date and location filters.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-[#e8ebe6] text-[#748078]">
              <tr>
                {[
                  "Event",
                  "Registrations",
                  "Attended",
                  "Visitors",
                  "Repeat attendance",
                  "Members",
                  "Reached",
                ].map((heading) => (
                  <th className="px-3 py-3 font-medium" key={heading}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0ec]">
              {filteredEvents.map((event) => {
                const registrations = filteredRegistrations.filter(
                  (item) => item.eventId === event.id,
                );
                const linkedNewcomers = newcomers.filter(
                  (newcomer) =>
                    newcomer.eventIds.includes(event.id) &&
                    (!activeRegionFilter ||
                      newcomer.regionId === activeRegionFilter) &&
                    (!activeChurchFilter ||
                      newcomer.churchId === activeChurchFilter),
                );
                const repeatCount = linkedNewcomers.filter(
                  (newcomer) => newcomer.attendanceHistory.length > 1,
                ).length;
                const memberCount = linkedNewcomers.filter(
                  (newcomer) =>
                    peopleById.get(newcomer.personId)?.recordStatus ===
                    "member",
                ).length;
                const reached = outreachActivities
                  .filter(
                    (activity) =>
                      activity.eventId === event.id &&
                      (!activeRegionFilter ||
                        activity.regionId === activeRegionFilter) &&
                      (!activeChurchFilter ||
                        activity.churchId === activeChurchFilter) &&
                      (!startDate || activity.activityDate >= startDate) &&
                      (!endDate || activity.activityDate <= endDate),
                  )
                  .reduce(
                    (total, activity) => total + activity.peopleReached,
                    0,
                  );
                return (
                  <tr className="text-[#536259]" key={event.id}>
                    <td className="px-3 py-3">
                      <span className="font-medium text-[#304137]">
                        {event.name}
                      </span>
                      <span className="mt-1 block text-[11px] text-[#879189]">
                        {formatDate(event.eventDate)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {
                        registrations.filter(
                          (item) =>
                            item.status === "Registered" ||
                            item.status === "Attended",
                        ).length
                      }
                    </td>
                    <td className="px-3 py-3">
                      {
                        registrations.filter(
                          (item) => item.status === "Attended",
                        ).length
                      }
                    </td>
                    <td className="px-3 py-3">
                      {
                        linkedNewcomers.filter(
                          (newcomer) => newcomer.referralEventId === event.id,
                        ).length
                      }
                    </td>
                    <td className="px-3 py-3">{repeatCount}</td>
                    <td className="px-3 py-3">{memberCount}</td>
                    <td className="px-3 py-3">{reached}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      {editingEventId && (
        <RecordDialog
          onClose={() => setEditingEventId("")}
          title={editingEvent ? "Edit event" : "Create event"}
        >
          <EventForm
            churches={accessibleChurches}
            currentUser={currentUser}
            event={editingEvent}
            onCancel={() => setEditingEventId("")}
            onSave={handleSaveEvent}
            regions={accessibleRegions}
            users={users}
          />
        </RecordDialog>
      )}
      {registeringEvent && (
        <RecordDialog
          onClose={() => {
            setRegisteringEventId("");
            setEditingRegistrationId("");
          }}
          title={editingRegistration ? "Edit registration" : "Register attendee"}
        >
          <EventRegistrationForm
            churches={accessibleChurches}
            event={registeringEvent}
            lockedIdentity={editingRegistration?.status === "Attended"}
            onCancel={() => {
              setRegisteringEventId("");
              setEditingRegistrationId("");
            }}
            onSave={(input) =>
              handleSaveRegistration(editingRegistrationId, input)
            }
            people={people}
            regions={accessibleRegions}
            registration={editingRegistration}
          />
        </RecordDialog>
      )}
      {selectedEvent && (
        <RecordDialog
          onClose={() => setViewingEventId("")}
          title="Event attendees"
        >
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#25392e]">
                  {selectedEvent.name}
                </h2>
                <p className="mt-1 text-xs text-[#879189]">
                  {formatDate(selectedEvent.eventDate)} ·{" "}
                  {selectedEvent.startTime}–{selectedEvent.endTime} ·{" "}
                  {selectedEvent.venue}
                </p>
              </div>
              <StatusPill>{selectedEvent.status}</StatusPill>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <StatCard
                label="Registrations"
                value={
                  selectedEventRegistrations.filter(
                    (item) =>
                      item.status === "Registered" ||
                      item.status === "Attended",
                  ).length
                }
              />
              <StatCard
                label="Actual attendance"
                value={
                  selectedEventRegistrations.filter(
                    (item) => item.status === "Attended",
                  ).length
                }
              />
              <StatCard
                label="Waiting list"
                value={
                  selectedEventRegistrations.filter(
                    (item) => item.status === "Waitlisted",
                  ).length
                }
              />
            </div>
            <div className="mt-5">
              <FilterSearch
                label="Search event attendees"
                onChange={setAttendeeSearch}
                placeholder="Search by name, email or telephone"
                value={attendeeSearch}
              />
            </div>
            <div className="mt-5 overflow-x-auto rounded-xl border border-[#edf0ec]">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead className="bg-[#f7f8f5] text-[#748078]">
                  <tr>
                    {[
                      "Attendee",
                      "Type",
                      "Local church",
                      "Contact",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th className="px-3 py-3 font-medium" key={heading}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0ec]">
                  {matchingEventRegistrations.map((registration) => {
                    const church = localChurches.find(
                      (item) => item.id === registration.churchId,
                    );
                    const person = registration.personId
                      ? peopleById.get(registration.personId)
                      : undefined;
                    const isMember =
                      person?.recordStatus === "member" &&
                      newcomersByPersonId.get(person.id)?.membershipDecision ===
                        "approved";
                    return (
                      <tr className="text-[#536259]" key={registration.id}>
                        <td className="px-3 py-3 font-medium text-[#304137]">
                          {registration.firstName} {registration.lastName}
                        </td>
                        <td className="px-3 py-3">
                          {isMember ? "Member" : registration.registrantType}
                        </td>
                        <td className="px-3 py-3">
                          {church?.name ?? "Unavailable"}
                        </td>
                        <td className="px-3 py-3">
                          <span className="block">{registration.email}</span>
                          <span className="mt-1 block text-[11px] text-[#879189]">
                            {registration.telephone}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <StatusPill>{registration.status}</StatusPill>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {registration.status === "Registered" &&
                              selectedEvent.eventDate <= todayString() && (
                              <button
                                className="rounded-lg bg-[#edf3ed] px-2 py-1.5 font-medium text-[#3d7054]"
                                onClick={() =>
                                  runStoreAction(() =>
                                    setEventRegistrationAttended(
                                      registration.id,
                                    ),
                                  )
                                }
                                type="button"
                              >
                                Check in
                              </button>
                            )}
                            {registration.status !== "Cancelled" && (
                              <>
                                <button
                                  className="rounded-lg px-2 py-1.5 font-medium text-[#536259] hover:bg-[#f4f7f3]"
                                  onClick={() => {
                                    setViewingEventId("");
                                    setRegisteringEventId(selectedEvent.id);
                                    setEditingRegistrationId(registration.id);
                                  }}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="rounded-lg px-2 py-1.5 font-medium text-[#a34d3e] hover:bg-[#fff3f1]"
                                  onClick={() =>
                                    runStoreAction(() =>
                                      cancelEventRegistration(registration.id),
                                    )
                                  }
                                  type="button"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {!matchingEventRegistrations.length && (
                    <tr>
                      <td
                        className="px-3 py-8 text-center text-[#879189]"
                        colSpan={6}
                      >
                        No registrations match the attendee search and location
                        filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                className="h-10 rounded-xl px-4 text-sm font-medium text-[#65736c] hover:bg-[#eff2ed]"
                onClick={() => setViewingEventId("")}
                type="button"
              >
                Close
              </button>
            </div>
          </div>
        </RecordDialog>
      )}
    </main>
  );
}
