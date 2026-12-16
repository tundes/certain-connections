"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  getUserScope,
  OutreachManagementError,
  useChurchNetwork,
  churchPositionOptions,
  type Member,
  type MemberInput,
} from "./member-store";

type MemberFormValues = Omit<MemberInput, "churchRoles"> & {
  churchPosition: string;
  customChurchPosition: string;
};

const fieldClassName =
  "h-11 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

function getInitialValues(member?: Member): MemberFormValues {
  const churchRoles = member?.churchRoles ?? [];
  const isSingleListedPosition =
    churchRoles.length === 1 &&
    churchPositionOptions.some((position) => position === churchRoles[0]);
  return {
    firstName: member?.firstName ?? "",
    lastName: member?.lastName ?? "",
    dateOfBirth: member?.dateOfBirth ?? "",
    gender: member?.gender ?? "",
    maritalStatus: member?.maritalStatus ?? "",
    address: member?.address ?? "",
    email: member?.email ?? "",
    telephone: member?.telephone ?? "",
    workArea: member?.workArea ?? "",
    workStatus: member?.workStatus ?? "",
    region: member?.region ?? "",
    localChurch: member?.localChurch ?? "",
    churchPosition: isSingleListedPosition
      ? churchRoles[0]
      : churchRoles.length
        ? "Other"
        : "",
    customChurchPosition: isSingleListedPosition ? "" : churchRoles.join(", "),
  };
}

function FormSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-[#edf0ec] py-6 first:pt-0 last:border-b-0">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#edf3ed] text-xs font-semibold text-[#3d7054]">
          {number}
        </span>
        <div>
          <h2 className="text-sm font-semibold text-[#304137]">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-[#879189]">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function FieldLabel({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0 space-y-1.5 text-xs font-medium text-[#58675e]">
      <span>
        {label}
        {required && <span className="ml-1 text-[#a75c4d]">*</span>}
      </span>
      {children}
    </label>
  );
}

function MemberForm({
  member,
  onSave,
  regions,
  localChurches,
}: {
  member?: Member;
  onSave: (input: MemberInput) => string | null;
  regions: { id: string; name: string }[];
  localChurches: { id: string; name: string; regionId: string }[];
}) {
  const [values, setValues] = useState(() => getInitialValues(member));
  const [error, setError] = useState("");

  function updateField(field: keyof MemberFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { churchPosition, customChurchPosition, ...memberFields } = values;
    const churchRoles =
      churchPosition === "Other"
        ? customChurchPosition
            .split(/[,\n]/)
            .map((role) => role.trim())
            .filter(Boolean)
        : churchPosition
          ? [churchPosition]
          : [];
    const message = onSave({ ...memberFields, churchRoles });
    if (message) {
      setError(message);
      return;
    }
  }

  const selectedRegion = regions.find((region) => region.name === values.region);
  const availableChurches = localChurches.filter(
    (church) => church.regionId === selectedRegion?.id,
  );

  return (
    <form onSubmit={handleSubmit}>
      <div className="px-5 sm:px-7">
        <FormSection
          description="Basic details used to identify and organize a member record."
          number="01"
          title="Personal information"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="First name" required>
              <input
                autoComplete="given-name"
                autoFocus
                className={fieldClassName}
                onChange={(event) => updateField("firstName", event.target.value)}
                placeholder="First name"
                required
                value={values.firstName}
              />
            </FieldLabel>
            <FieldLabel label="Last name" required>
              <input
                autoComplete="family-name"
                className={fieldClassName}
                onChange={(event) => updateField("lastName", event.target.value)}
                placeholder="Last name"
                required
                value={values.lastName}
              />
            </FieldLabel>
            <FieldLabel label="Date of birth" required>
              <input
                className={fieldClassName}
                onChange={(event) =>
                  updateField("dateOfBirth", event.target.value)
                }
                required
                type="date"
                value={values.dateOfBirth}
              />
            </FieldLabel>
            <FieldLabel label="Gender" required>
              <select
                className={fieldClassName}
                onChange={(event) => updateField("gender", event.target.value)}
                required
                value={values.gender}
              >
                <option disabled value="">
                  Select gender
                </option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer not to say</option>
              </select>
            </FieldLabel>
            <FieldLabel label="Marital status" required>
              <select
                className={fieldClassName}
                onChange={(event) =>
                  updateField("maritalStatus", event.target.value)
                }
                required
                value={values.maritalStatus}
              >
                <option disabled value="">
                  Select marital status
                </option>
                <option>Single</option>
                <option>Married</option>
                <option>Separated</option>
                <option>Divorced</option>
                <option>Widowed</option>
              </select>
            </FieldLabel>
          </div>
        </FormSection>

        <FormSection
          description="How the church can reach this member."
          number="02"
          title="Contact information"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="Address">
              <textarea
                autoComplete="street-address"
                className={`${fieldClassName} h-auto min-h-24 resize-y py-3`}
                onChange={(event) => updateField("address", event.target.value)}
                placeholder="Street address, city"
                rows={3}
                value={values.address}
              />
            </FieldLabel>
            <div className="grid content-start gap-4">
              <FieldLabel label="Email address" required>
                <input
                  autoComplete="email"
                  className={fieldClassName}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="name@example.org"
                  required
                  type="email"
                  value={values.email}
                />
              </FieldLabel>
              <FieldLabel label="Telephone number" required>
                <input
                  autoComplete="tel"
                  className={fieldClassName}
                  onChange={(event) =>
                    updateField("telephone", event.target.value)
                  }
                  placeholder="+44 7700 900123"
                  required
                  type="tel"
                  value={values.telephone}
                />
              </FieldLabel>
            </div>
          </div>
        </FormSection>

        <FormSection
          description="Employment details for the member directory."
          number="03"
          title="Employment information"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="Work area" required>
              <select
                className={fieldClassName}
                onChange={(event) => updateField("workArea", event.target.value)}
                required
                value={values.workArea}
              >
                <option disabled value="">
                  Select work area
                </option>
                <option>Education</option>
                <option>Healthcare</option>
                <option>IT</option>
                <option>Student</option>
                <option>Business</option>
                <option>Other</option>
              </select>
            </FieldLabel>
            <FieldLabel label="Work status" required>
              <select
                className={fieldClassName}
                onChange={(event) =>
                  updateField("workStatus", event.target.value)
                }
                required
                value={values.workStatus}
              >
                <option disabled value="">
                  Select work status
                </option>
                <option>Employed</option>
                <option>Self-employed</option>
                <option>Unemployed</option>
                <option>Student</option>
                <option>Retired</option>
              </select>
            </FieldLabel>
          </div>
        </FormSection>

        <FormSection
          description="Connect the member to a local congregation and church position."
          number="04"
          title="Church information"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldLabel label="Region" required>
              <select
                className={fieldClassName}
                onChange={(event) => {
                  updateField("region", event.target.value);
                  updateField("localChurch", "");
                }}
                required
                value={values.region}
              >
                <option disabled value="">
                  Select region
                </option>
                {regions.map((region) => (
                  <option key={region.id}>{region.name}</option>
                ))}
              </select>
            </FieldLabel>
            <FieldLabel label="Local church" required>
              <select
                className={fieldClassName}
                disabled={!values.region}
                onChange={(event) =>
                  updateField("localChurch", event.target.value)
                }
                required
                value={values.localChurch}
              >
                <option disabled value="">
                  {values.region ? "Select local church" : "Select a region first"}
                </option>
                {availableChurches.map((church) => (
                  <option key={church.id}>{church.name}</option>
                ))}
              </select>
            </FieldLabel>
            <FieldLabel label="Church Position" required>
              <select
                className={fieldClassName}
                onChange={(event) => {
                  updateField("churchPosition", event.target.value);
                  if (event.target.value !== "Other") {
                    updateField("customChurchPosition", "");
                  }
                }}
                required
                value={values.churchPosition}
              >
                <option disabled value="">
                  Select church position
                </option>
                {churchPositionOptions.map((position) => (
                  <option key={position}>{position}</option>
                ))}
              </select>
            </FieldLabel>
            {values.churchPosition === "Other" && (
              <FieldLabel label="Custom church position" required>
                <input
                  className={fieldClassName}
                  onChange={(event) =>
                    updateField("customChurchPosition", event.target.value)
                  }
                  placeholder="Enter church position"
                  required
                  value={values.customChurchPosition}
                />
              </FieldLabel>
            )}
          </div>
        </FormSection>
      </div>

      {error && (
        <p
          className="mx-5 mb-4 rounded-xl border border-[#efded9] bg-[#fff9f7] px-4 py-3 text-sm text-[#a34d3e] sm:mx-7"
          role="alert"
        >
          {error}
        </p>
      )}
      <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-[#e8ebe6] bg-[#fbfcfa]/95 px-5 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <p className="text-[11px] text-[#929b94]">
          <span className="text-[#a75c4d]">*</span> Required fields
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-[#65736c] transition hover:bg-[#eff2ed] hover:text-[#304137]"
            href="/members"
          >
            Cancel
          </Link>
          <button
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#28543e] px-5 text-sm font-medium text-white transition hover:bg-[#1f4533] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#517a60]"
            type="submit"
          >
            Save member
          </button>
        </div>
      </div>
    </form>
  );
}

export default function MemberFormPage({
  memberId,
}: {
  memberId?: string;
}) {
  const router = useRouter();
  const {
    members,
    regions,
    localChurches,
    currentUser,
    addMember,
    updateMember,
  } = useChurchNetwork();
  const scope = getUserScope(currentUser, regions, localChurches);
  const accessibleRegions = regions.filter((region) =>
    scope.regionIds.includes(region.id),
  );
  const accessibleChurches = localChurches.filter((church) =>
    scope.churchIds.includes(church.id),
  );
  const member = members.find((record) => record.id === memberId);
  const isEditing = memberId !== undefined;

  if (isEditing && !member) {
    return (
      <main className="mx-auto max-w-[1480px] px-4 py-10 sm:px-7 lg:px-10">
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-7">
          <h1 className="text-xl font-semibold text-[#1c3025]">
            Member record not found
          </h1>
          <p className="mt-2 text-sm text-[#748078]">
            This sample record may have been cleared by a page refresh.
          </p>
          <Link
            className="mt-5 inline-flex text-sm font-medium text-[#3d7054] hover:text-[#234b37]"
            href="/members"
          >
            Return to members
          </Link>
        </div>
      </main>
    );
  }

  function handleSave(input: MemberInput) {
    try {
      if (member) {
        updateMember(member.id, input);
      } else {
        addMember(input);
      }
      router.push("/members");
      return null;
    } catch (error) {
      if (error instanceof OutreachManagementError) return error.message;
      throw error;
    }
  }

  return (
    <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12">
      <header className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
          <Link className="transition hover:text-[#3d7054]" href="/members">
            Members
          </Link>
          <span className="mx-2 text-[#bbc3bc]">/</span>
          {member ? "Edit member" : "Add member"}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
              {member ? "Edit member" : "Add member"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#748078]">
              {member
                ? "Update this member's information."
                : "Add a member to your church network directory."}
            </p>
          </div>
          {member && (
            <span className="w-fit rounded-full border border-[#e3e8e1] bg-white px-3.5 py-2 text-xs font-medium text-[#68756d]">
              {member.id}
            </span>
          )}
        </div>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e9e9dc] bg-[#fbfaf3] px-4 py-3 text-xs leading-5 text-[#77765f]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#d4a759]" />
        This is sample data. Changes are held in memory and reset on refresh.
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-[0_2px_8px_rgba(27,48,37,0.025)]">
        <MemberForm
          key={member?.id ?? "new-member"}
          localChurches={accessibleChurches}
          member={member}
          onSave={handleSave}
          regions={accessibleRegions}
        />
      </div>
    </main>
  );
}
