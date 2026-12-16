"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "../components/icons";
import {
  FamilyRelationshipError,
  getMemberName,
  useChurchNetwork,
  type FamilyRelationship,
  type FamilyRelationshipType,
  type Member,
} from "./member-store";

const fieldClassName =
  "h-10 w-full rounded-xl border border-[#e1e7e1] bg-white px-3 text-sm text-[#304137] outline-none transition focus:border-[#6c927a] focus:ring-2 focus:ring-[#dce9df]";

const relationshipOptions: {
  value: FamilyRelationshipType;
  label: string;
}[] = [
  { value: "spouse", label: "Spouse" },
  { value: "parent", label: "Parent" },
  { value: "child", label: "Child" },
  { value: "other", label: "Other" },
];

function isFamilyRelationshipType(
  value: string,
): value is FamilyRelationshipType {
  return relationshipOptions.some((option) => option.value === value);
}

function reverseRelationshipType(
  type: FamilyRelationshipType,
): FamilyRelationshipType {
  if (type === "parent") return "child";
  if (type === "child") return "parent";
  return type;
}

function getRelationshipForMember(
  relationship: FamilyRelationship,
  memberId: string,
) {
  return relationship.memberId === memberId
    ? relationship
    : {
        ...relationship,
        relatedMemberId: relationship.memberId,
        type: reverseRelationshipType(relationship.type),
      };
}

function relationshipLabel(
  type: FamilyRelationshipType,
  description: string,
) {
  const label =
    relationshipOptions.find((option) => option.value === type)?.label ??
    "Family member";
  return type === "other" && description
    ? `${label}: ${description}`
    : label;
}

export default function FamilyRelationships({ member }: { member: Member }) {
  const {
    members,
    familyRelationships,
    addFamilyRelationship,
    updateFamilyRelationship,
    removeFamilyRelationship,
  } = useChurchNetwork();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRelationshipId, setEditingRelationshipId] = useState<
    string | null
  >(null);
  const [relatedMemberId, setRelatedMemberId] = useState("");
  const [type, setType] = useState<FamilyRelationshipType>("spouse");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const memberRelationships = familyRelationships
    .filter(
      (relationship) =>
        relationship.memberId === member.id ||
        relationship.relatedMemberId === member.id,
    )
    .map((relationship) => {
      const orientedRelationship = getRelationshipForMember(
        relationship,
        member.id,
      );
      const relatedMember = members.find(
        (record) => record.id === orientedRelationship.relatedMemberId,
      );
      return relatedMember ? { relationship, relatedMember, orientedRelationship } : null;
    })
    .filter(
      (
        entry,
      ): entry is {
        relationship: FamilyRelationship;
        relatedMember: Member;
        orientedRelationship: FamilyRelationship;
      } => entry !== null,
    );

  const availableMembers = members.filter((candidate) => {
    if (candidate.id === member.id) return false;
    return !memberRelationships.some(
      (entry) =>
        entry.relatedMember.id === candidate.id &&
        entry.relationship.id !== editingRelationshipId,
    );
  });

  function resetForm() {
    setIsFormOpen(false);
    setEditingRelationshipId(null);
    setRelatedMemberId("");
    setType("spouse");
    setDescription("");
    setError("");
  }

  function openAddForm() {
    setEditingRelationshipId(null);
    setRelatedMemberId("");
    setType("spouse");
    setDescription("");
    setError("");
    setIsFormOpen(true);
  }

  function openEditForm(relationship: FamilyRelationship) {
    const orientedRelationship = getRelationshipForMember(
      relationship,
      member.id,
    );
    setEditingRelationshipId(relationship.id);
    setRelatedMemberId(orientedRelationship.relatedMemberId);
    setType(orientedRelationship.type);
    setDescription(orientedRelationship.description);
    setError("");
    setIsFormOpen(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const input = {
        memberId: member.id,
        relatedMemberId,
        type,
        description: type === "other" ? description : "",
      };
      if (editingRelationshipId) {
        updateFamilyRelationship(editingRelationshipId, input);
      } else {
        addFamilyRelationship(input);
      }
      resetForm();
    } catch (caughtError) {
      if (caughtError instanceof FamilyRelationshipError) {
        setError(caughtError.message);
        return;
      }
      throw caughtError;
    }
  }

  function handleRemove(relationshipId: string) {
    try {
      removeFamilyRelationship(relationshipId);
    } catch (caughtError) {
      if (caughtError instanceof FamilyRelationshipError) {
        setError(caughtError.message);
        return;
      }
      throw caughtError;
    }
  }

  return (
    <section
      aria-labelledby="family-relationships-heading"
      className="mt-7 border-t border-[#e8ebe6] pt-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3
            className="text-sm font-semibold text-[#304137]"
            id="family-relationships-heading"
          >
            Family relationships
          </h3>
          <p className="mt-1 text-xs text-[#879189]">
            Linked family members and their relationship to {member.firstName}.
          </p>
        </div>
        {!isFormOpen && members.length > 1 && (
          <button
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#edf3ed] px-3 text-xs font-medium text-[#3d7054] transition hover:bg-[#e1ece2]"
            onClick={openAddForm}
            type="button"
          >
            <Icon className="size-3.5" name="plus" />
            Add
          </button>
        )}
      </div>

      {memberRelationships.length ? (
        <ul className="mt-4 divide-y divide-[#edf0ec] rounded-xl border border-[#edf0ec] bg-white">
          {memberRelationships.map(
            ({ relationship, relatedMember, orientedRelationship }) => (
              <li
                className="flex items-center justify-between gap-3 px-3 py-3"
                key={relationship.id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf2ec] text-[#3a705b]">
                    <Icon className="size-4" name="members" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#304137]">
                      {getMemberName(relatedMember)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#879189]">
                      {relationshipLabel(
                        orientedRelationship.type,
                        orientedRelationship.description,
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    aria-label={`Edit relationship with ${getMemberName(relatedMember)}`}
                    className="flex size-8 items-center justify-center rounded-lg text-[#718078] transition hover:bg-[#eff2ed] hover:text-[#304137]"
                    onClick={() => openEditForm(relationship)}
                    type="button"
                  >
                    <Icon className="size-3.5" name="edit" />
                  </button>
                  <button
                    aria-label={`Remove relationship with ${getMemberName(relatedMember)}`}
                    className="flex size-8 items-center justify-center rounded-lg text-[#9a6b63] transition hover:bg-[#f8eeeb] hover:text-[#8d473c]"
                    onClick={() => handleRemove(relationship.id)}
                    type="button"
                  >
                    <Icon className="size-3.5" name="close" />
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-[#dce3db] px-4 py-5 text-center text-xs text-[#879189]">
          No family relationships have been added.
        </p>
      )}

      {error && !isFormOpen && (
        <p className="mt-3 text-xs text-[#a34d3e]" role="alert">
          {error}
        </p>
      )}

      {isFormOpen && (
        <form
          className="mt-4 rounded-xl border border-[#e8ebe6] bg-white p-4"
          onSubmit={handleSubmit}
        >
          <h4 className="text-xs font-semibold text-[#43534a]">
            {editingRelationshipId
              ? "Edit family relationship"
              : "Add family relationship"}
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Family member</span>
              <select
                className={fieldClassName}
                onChange={(event) => setRelatedMemberId(event.target.value)}
                required
                value={relatedMemberId}
              >
                <option disabled value="">
                  Select a member
                </option>
                {availableMembers.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {getMemberName(candidate)} ({candidate.id})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-[#58675e]">
              <span>Relationship to {member.firstName}</span>
              <select
                className={fieldClassName}
                onChange={(event) => {
                  if (isFamilyRelationshipType(event.target.value)) {
                    setType(event.target.value);
                  }
                }}
                required
                value={type}
              >
                {relationshipOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {type === "other" && (
              <label className="block space-y-1.5 text-xs font-medium text-[#58675e] sm:col-span-2">
                <span>Relationship description</span>
                <input
                  className={fieldClassName}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="For example: sibling, grandparent"
                  required
                  value={description}
                />
              </label>
            )}
          </div>
          {error && (
            <p className="mt-3 text-xs text-[#a34d3e]" role="alert">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              className="inline-flex h-9 items-center justify-center rounded-xl px-3 text-xs font-medium text-[#65736c] transition hover:bg-[#eff2ed]"
              onClick={resetForm}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex h-9 items-center justify-center rounded-xl bg-[#28543e] px-4 text-xs font-medium text-white transition hover:bg-[#1f4533]"
              disabled={!availableMembers.length && !editingRelationshipId}
              type="submit"
            >
              Save relationship
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
