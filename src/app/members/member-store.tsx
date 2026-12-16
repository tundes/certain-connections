"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type Member = {
  id: string;
  joinedAt: string;
  recordStatus: "newcomer" | "member";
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
  region: string;
  localChurch: string;
  churchRoles: string[];
};

export type MemberInput = Omit<Member, "id" | "joinedAt" | "recordStatus">;

export type FamilyRelationshipType = "spouse" | "parent" | "child" | "other";

export type FamilyRelationship = {
  id: string;
  memberId: string;
  relatedMemberId: string;
  type: FamilyRelationshipType;
  description: string;
};

export type FamilyRelationshipInput = Omit<FamilyRelationship, "id">;

export class FamilyRelationshipError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FamilyRelationshipError";
  }
}

export const userRoles = [
  "National Administrator",
  "Regional Overseer",
  "Regional Administrator",
  "Local Church Pastor",
  "Local Church Administrator",
] as const;

export type UserRole = (typeof userRoles)[number];

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  regionId: string | null;
  churchId: string | null;
  active: boolean;
};

export type AppUserInput = Omit<AppUser, "id" | "active">;

export class UserManagementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserManagementError";
  }
}

export const newcomerStages = [
  "First-time Visitor",
  "Follow-up Required",
  "Contact Made",
  "Attending Regularly",
  "Interested in Membership",
  "Membership Process",
] as const;

export type NewcomerStage = (typeof newcomerStages)[number];
export type AttendanceStatus = "active" | "stopped" | "withdrawn";
export type MembershipDecision =
  | "not-requested"
  | "pending"
  | "approved"
  | "deferred"
  | "declined";
export type ReferralSource =
  | "Personal invitation"
  | "Friend / family"
  | "Social media"
  | "Website"
  | "Evangelism outreach"
  | "Church event"
  | "Walk-in";
export type FollowUpType = "Call" | "Visit" | "Message" | "Conversation";
export type FollowUpStatus = "Scheduled" | "Completed" | "Cancelled";
export type MembershipRequirementStatus =
  | "Completed"
  | "Pending"
  | "Not applicable";

export type AttendanceRecord = {
  id: string;
  date: string;
  note: string;
};

export type MembershipRequirement = {
  id: string;
  name: string;
  status: MembershipRequirementStatus;
};

export type NewcomerRecord = {
  personId: string;
  firstVisitDate: string;
  regionId: string;
  churchId: string;
  referralSource: ReferralSource;
  invitedBy: string;
  invitedByMemberId?: string | null;
  stage: NewcomerStage;
  attendanceStatus: AttendanceStatus;
  attendanceHistory: AttendanceRecord[];
  assignedToUserId: string | null;
  followUpConsent: boolean;
  interestedInMembership: boolean;
  membershipDecision: MembershipDecision;
  membershipDecisionDate: string;
  approvedByUserId: string | null;
  membershipNotes: string;
  requirements: MembershipRequirement[];
  outreachId: string | null;
};

export type NewcomerInput = {
  person: Pick<MemberInput, "firstName" | "lastName"> &
    Partial<Omit<MemberInput, "firstName" | "lastName">>;
  firstVisitDate: string;
  regionId: string;
  churchId: string;
  referralSource: ReferralSource;
  invitedBy: string;
  invitedByMemberId?: string | null;
  stage?: NewcomerStage;
  attendanceStatus?: AttendanceStatus;
  assignedToUserId?: string | null;
  followUpConsent?: boolean;
  outreachId?: string | null;
};

export type FollowUpRecord = {
  id: string;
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

export type FollowUpInput = Omit<FollowUpRecord, "id">;

export type OutreachActivity = {
  id: string;
  name: string;
  activityDate: string;
  location: string;
  regionId: string;
  churchId: string;
  participantUserIds: string[];
  peopleReached: number;
  newConverts: number;
  agreedFollowUps: number;
  convertPersonIds: string[];
  followUpPersonIds: string[];
};

export type OutreachActivityInput = Omit<
  OutreachActivity,
  "id" | "convertPersonIds" | "followUpPersonIds"
>;

export type OutreachConvertInput = {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  followUpConsent: boolean;
  assignedToUserId: string | null;
  followUpDate: string;
};

export class OutreachManagementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OutreachManagementError";
  }
}

export type Region = {
  id: string;
  name: string;
  overseer: string;
};

export type RegionInput = Omit<Region, "id">;

export type LocalChurch = {
  id: string;
  name: string;
  regionId: string;
  pastor: string;
  address: string;
  email: string;
  telephone: string;
};

export type LocalChurchInput = Omit<LocalChurch, "id">;

export type UserScope = {
  national: boolean;
  regionIds: string[];
  churchIds: string[];
};

export function getUserScope(
  user: AppUser,
  regions: Region[],
  localChurches: LocalChurch[],
): UserScope {
  if (user.role === "National Administrator") {
    return {
      national: true,
      regionIds: regions.map((region) => region.id),
      churchIds: localChurches.map((church) => church.id),
    };
  }
  if (user.regionId) {
    return {
      national: false,
      regionIds: [user.regionId],
      churchIds: localChurches
        .filter((church) => church.regionId === user.regionId)
        .map((church) => church.id),
    };
  }
  const church = localChurches.find((item) => item.id === user.churchId);
  return {
    national: false,
    regionIds: church ? [church.regionId] : [],
    churchIds: church ? [church.id] : [],
  };
}

export function userCanAccessLocation(
  user: AppUser,
  regionId: string,
  churchId: string,
  regions: Region[],
  localChurches: LocalChurch[],
) {
  const church = localChurches.find((item) => item.id === churchId);
  const scope = getUserScope(user, regions, localChurches);
  return Boolean(
    regions.some((region) => region.id === regionId) &&
      church?.regionId === regionId &&
      scope.regionIds.includes(regionId) &&
      scope.churchIds.includes(churchId),
  );
}

export function canApproveMembership(
  user: AppUser,
  regionId: string,
  churchId: string,
  regions: Region[],
  localChurches: LocalChurch[],
) {
  return (
    [
      "National Administrator",
      "Regional Overseer",
      "Regional Administrator",
      "Local Church Pastor",
    ].includes(user.role) &&
    userCanAccessLocation(user, regionId, churchId, regions, localChurches)
  );
}

const sampleRegions: Region[] = [
  { id: "region-buckinghamshire", name: "Buckinghamshire", overseer: "Pastor Grace Thompson" },
  { id: "region-borough", name: "Borough", overseer: "Pastor Daniel Mensah" },
  { id: "region-bristol", name: "Bristol", overseer: "Pastor Andrew Clarke" },
  { id: "region-dulwich", name: "Dulwich", overseer: "Pastor Naomi Ellis" },
  { id: "region-kent", name: "Kent", overseer: "Pastor James Okoro" },
  { id: "region-plaistow", name: "Plaistow", overseer: "Pastor Lydia Morgan" },
  { id: "region-yorkshire", name: "Yorkshire", overseer: "Pastor Michael Adeyemi" },
];

function createSampleChurch(
  id: string,
  name: string,
  regionId: string,
  pastor: string,
  address: string,
  telephone: string,
): LocalChurch {
  return {
    id: `church-${id}`,
    name,
    regionId,
    pastor,
    address,
    email: `${id}@example.org`,
    telephone,
  };
}

const sampleChurches: LocalChurch[] = [
  createSampleChurch("grace-community", "Grace Community Church", "region-buckinghamshire", "Pastor Sarah Cole", "14 Cedar Lane, Buckinghamshire", "+44 7700 900101"),
  createSampleChurch("new-hope", "New Hope Chapel", "region-borough", "Pastor David Mensah", "82 Willow Street, Borough", "+44 7700 900102"),
  createSampleChurch("st-marks", "St. Mark's Church", "region-bristol", "Pastor Helen Carter", "25 Orchard Road, Bristol", "+44 7700 900103"),
  createSampleChurch("harbor-light", "Harbor Light Church", "region-dulwich", "Pastor Kwame Mensah", "6 Harbor View, Dulwich", "+44 7700 900104"),
  createSampleChurch("riverside", "Riverside Fellowship", "region-kent", "Pastor Naomi Patel", "41 Riverside Walk, Kent", "+44 7700 900105"),
  createSampleChurch("eastgate", "Eastgate Chapel", "region-plaistow", "Pastor Elias Haddad", "9 Eastgate Avenue, Plaistow", "+44 7700 900106"),
  createSampleChurch("harlow", "Harlow", "region-plaistow", "Pastor Ruth Bailey", "1 Market Street, Harlow", "+44 7700 900107"),
  createSampleChurch("romford", "Romford", "region-plaistow", "Pastor Peter Williams", "12 Station Road, Romford", "+44 7700 900108"),
  createSampleChurch("tottenham", "Tottenham", "region-plaistow", "Pastor Esther Okafor", "8 High Road, Tottenham", "+44 7700 900109"),
  createSampleChurch("chingford", "Chingford", "region-plaistow", "Pastor Michael Chen", "5 Station Road, Chingford", "+44 7700 900110"),
  createSampleChurch("norwich", "Norwich", "region-plaistow", "Pastor Grace Ndlovu", "17 Riverside Road, Norwich", "+44 7700 900111"),
  createSampleChurch("great-yarmouth", "Great Yarmouth", "region-plaistow", "Pastor Samuel Brooks", "3 Marine Parade, Great Yarmouth", "+44 7700 900112"),
  createSampleChurch("cambridge", "Cambridge", "region-plaistow", "Pastor Miriam Chen", "22 Mill Road, Cambridge", "+44 7700 900113"),
  createSampleChurch("plaistow", "Plaistow", "region-plaistow", "Pastor Daniel Brooks", "31 Barking Road, Plaistow", "+44 7700 900114"),
  createSampleChurch("mount-olive", "Mount Olive Community Church", "region-yorkshire", "Pastor Miriam Chen", "17 Olive Grove, Yorkshire", "+44 7700 900115"),
  createSampleChurch("northside", "Northside Fellowship", "region-yorkshire", "Pastor Samuel Ndlovu", "33 Cedar Grove, Yorkshire", "+44 7700 900116"),
  createSampleChurch("cedar-grove", "Cedar Grove Church", "region-yorkshire", "Pastor Naomi Ellis", "9 Cedar Grove, Yorkshire", "+44 7700 900117"),
];

const sampleUsers: AppUser[] = [
  {
    id: "user-1",
    name: "Naomi Adeyemi",
    email: "naomi.adeyemi@example.org",
    role: "National Administrator",
    regionId: null,
    churchId: null,
    active: true,
  },
  {
    id: "user-2",
    name: "Lydia Morgan",
    email: "lydia.morgan@example.org",
    role: "Regional Overseer",
    regionId: "region-plaistow",
    churchId: null,
    active: true,
  },
  {
    id: "user-3",
    name: "Grace Thompson",
    email: "grace.thompson@example.org",
    role: "Regional Administrator",
    regionId: "region-buckinghamshire",
    churchId: null,
    active: true,
  },
  {
    id: "user-4",
    name: "Elias Haddad",
    email: "elias.haddad.user@example.org",
    role: "Local Church Pastor",
    regionId: null,
    churchId: "church-eastgate",
    active: true,
  },
  {
    id: "user-5",
    name: "Samuel Ndlovu",
    email: "samuel.ndlovu.user@example.org",
    role: "Local Church Administrator",
    regionId: null,
    churchId: "church-northside",
    active: true,
  },
  {
    id: "user-6",
    name: "David Mensah",
    email: "david.mensah@example.org",
    role: "Local Church Pastor",
    regionId: null,
    churchId: "church-new-hope",
    active: true,
  },
  {
    id: "user-7",
    name: "Sarah Cole",
    email: "sarah.cole@example.org",
    role: "Local Church Administrator",
    regionId: null,
    churchId: "church-grace-community",
    active: true,
  },
];

export function getMemberName(member: Member) {
  return `${member.firstName} ${member.lastName}`.trim();
}

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

const sampleMembers: Member[] = [
  {
    id: "MEM-1042",
    joinedAt: "2026-12-03",
    recordStatus: "member",
    firstName: "Amara",
    lastName: "Okafor",
    dateOfBirth: "1987-04-12",
    gender: "Female",
    maritalStatus: "Married",
    address: "14 Cedar Lane, Central City",
    email: "amara.okafor@example.org",
    telephone: "+1 (202) 555-0101",
    workArea: "Education",
    workStatus: "Employed",
    region: "Buckinghamshire",
    localChurch: "Grace Community Church",
    churchRoles: ["Choir", "Community outreach"],
  },
  {
    id: "MEM-1041",
    joinedAt: "2026-11-18",
    recordStatus: "member",
    firstName: "Daniel",
    lastName: "Brooks",
    dateOfBirth: "1976-09-23",
    gender: "Male",
    maritalStatus: "Married",
    address: "82 Willow Street, Central City",
    email: "daniel.brooks@example.org",
    telephone: "+1 (202) 555-0102",
    workArea: "Business",
    workStatus: "Self-employed",
    region: "Borough",
    localChurch: "New Hope Chapel",
    churchRoles: ["Usher"],
  },
  {
    id: "MEM-1040",
    joinedAt: "2026-10-04",
    recordStatus: "member",
    firstName: "Sofia",
    lastName: "Martinez",
    dateOfBirth: "1992-01-08",
    gender: "Female",
    maritalStatus: "Single",
    address: "25 Orchard Road, Central City",
    email: "sofia.martinez@example.org",
    telephone: "+1 (202) 555-0103",
    workArea: "Healthcare",
    workStatus: "Employed",
    region: "Bristol",
    localChurch: "St. Mark's Church",
    churchRoles: ["Youth mentor"],
  },
  {
    id: "MEM-1039",
    joinedAt: "2026-09-11",
    recordStatus: "member",
    firstName: "Kwame",
    lastName: "Mensah",
    dateOfBirth: "1984-06-17",
    gender: "Male",
    maritalStatus: "Married",
    address: "6 Harbor View, Coastal City",
    email: "kwame.mensah@example.org",
    telephone: "+1 (202) 555-0104",
    workArea: "IT",
    workStatus: "Employed",
    region: "Dulwich",
    localChurch: "Harbor Light Church",
    churchRoles: ["Music team"],
  },
  {
    id: "MEM-1038",
    joinedAt: "2026-05-22",
    recordStatus: "member",
    firstName: "Naomi",
    lastName: "Patel",
    dateOfBirth: "1990-11-02",
    gender: "Female",
    maritalStatus: "Single",
    address: "41 Riverside Walk, Coastal City",
    email: "naomi.patel@example.org",
    telephone: "+1 (202) 555-0105",
    workArea: "Healthcare",
    workStatus: "Employed",
    region: "Kent",
    localChurch: "Riverside Fellowship",
    churchRoles: ["Children's ministry"],
  },
  {
    id: "MEM-1037",
    joinedAt: "2026-02-14",
    recordStatus: "member",
    firstName: "Elias",
    lastName: "Haddad",
    dateOfBirth: "1969-03-30",
    gender: "Male",
    maritalStatus: "Widowed",
    address: "9 Eastgate Avenue, Eastern City",
    email: "elias.haddad@example.org",
    telephone: "+1 (202) 555-0106",
    workArea: "Business",
    workStatus: "Retired",
    region: "Plaistow",
    localChurch: "Eastgate Chapel",
    churchRoles: ["Deacon"],
  },
  {
    id: "MEM-1036",
    joinedAt: "2025-11-06",
    recordStatus: "member",
    firstName: "Miriam",
    lastName: "Chen",
    dateOfBirth: "1995-08-14",
    gender: "Female",
    maritalStatus: "Single",
    address: "17 Olive Grove, Eastern City",
    email: "miriam.chen@example.org",
    telephone: "+1 (202) 555-0107",
    workArea: "Education",
    workStatus: "Student",
    region: "Yorkshire",
    localChurch: "Mount Olive Community Church",
    churchRoles: ["Volunteer"],
  },
  {
    id: "MEM-1035",
    joinedAt: "2024-06-18",
    recordStatus: "member",
    firstName: "Samuel",
    lastName: "Ndlovu",
    dateOfBirth: "1981-12-05",
    gender: "Male",
    maritalStatus: "Divorced",
    address: "33 Cedar Grove, Northern City",
    email: "samuel.ndlovu@example.org",
    telephone: "+1 (202) 555-0108",
    workArea: "Other",
    workStatus: "Unemployed",
    region: "Yorkshire",
    localChurch: "Northside Fellowship",
    churchRoles: ["Facilities team"],
  },
];

function getMembershipRequirements(churchId: string): MembershipRequirement[] {
  const churchSpecificRequirements: Record<string, string[]> = {
    "church-eastgate": [
      "Welcome and membership class",
      "Pastoral conversation",
      "Baptism or faith testimony",
    ],
    "church-northside": [
      "New member orientation",
      "Meet with the local pastor",
      "Complete membership application",
    ],
  };
  const names =
    churchSpecificRequirements[churchId] ??
    [
      "Membership orientation",
      "Pastoral conversation",
      "Complete membership application",
    ];
  return names.map((name, index) => ({
    id: `${churchId}-requirement-${index + 1}`,
    name,
    status: "Pending",
  }));
}

const sampleNewcomers: NewcomerRecord[] = [
  {
    personId: "P-1001",
    firstVisitDate: "2026-12-10",
    regionId: "region-plaistow",
    churchId: "church-eastgate",
    referralSource: "Evangelism outreach",
    invitedBy: "Lydia Morgan",
    stage: "Follow-up Required",
    attendanceStatus: "active",
    attendanceHistory: [
      { id: "visit-1001-1", date: "2026-12-10", note: "Winter food drive" },
      { id: "visit-1001-2", date: "2026-12-14", note: "Sunday service" },
    ],
    assignedToUserId: "user-4",
    followUpConsent: true,
    interestedInMembership: false,
    membershipDecision: "not-requested",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "",
    requirements: getMembershipRequirements("church-eastgate"),
    outreachId: "outreach-1",
  },
  {
    personId: "P-1002",
    firstVisitDate: "2026-11-20",
    regionId: "region-buckinghamshire",
    churchId: "church-grace-community",
    referralSource: "Friend / family",
    invitedBy: "Naomi Adeyemi",
    stage: "Attending Regularly",
    attendanceStatus: "active",
    attendanceHistory: [
      { id: "visit-1002-1", date: "2026-11-20", note: "First Sunday visit" },
      { id: "visit-1002-2", date: "2026-11-29", note: "Sunday service" },
      { id: "visit-1002-3", date: "2026-12-06", note: "Sunday service" },
      { id: "visit-1002-4", date: "2026-12-13", note: "Sunday service" },
    ],
    assignedToUserId: "user-7",
    followUpConsent: true,
    interestedInMembership: false,
    membershipDecision: "not-requested",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "",
    requirements: getMembershipRequirements("church-grace-community"),
    outreachId: null,
  },
  {
    personId: "P-1003",
    firstVisitDate: "2026-11-28",
    regionId: "region-borough",
    churchId: "church-new-hope",
    referralSource: "Website",
    invitedBy: "",
    stage: "Interested in Membership",
    attendanceStatus: "active",
    attendanceHistory: [
      { id: "visit-1003-1", date: "2026-11-28", note: "First Sunday visit" },
      { id: "visit-1003-2", date: "2026-12-05", note: "Sunday service" },
      { id: "visit-1003-3", date: "2026-12-12", note: "Sunday service" },
    ],
    assignedToUserId: "user-6",
    followUpConsent: true,
    interestedInMembership: true,
    membershipDecision: "not-requested",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "Would like to learn about the membership process.",
    requirements: getMembershipRequirements("church-new-hope"),
    outreachId: null,
  },
  {
    personId: "P-1004",
    firstVisitDate: "2026-10-25",
    regionId: "region-yorkshire",
    churchId: "church-northside",
    referralSource: "Church event",
    invitedBy: "Samuel Ndlovu",
    stage: "Membership Process",
    attendanceStatus: "active",
    attendanceHistory: [
      { id: "visit-1004-1", date: "2026-10-25", note: "Community lunch" },
      { id: "visit-1004-2", date: "2026-11-01", note: "Sunday service" },
      { id: "visit-1004-3", date: "2026-11-08", note: "Sunday service" },
    ],
    assignedToUserId: "user-5",
    followUpConsent: true,
    interestedInMembership: true,
    membershipDecision: "pending",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "Application is ready for a leader's review.",
    requirements: [
      {
        id: "church-northside-requirement-1",
        name: "New member orientation",
        status: "Completed",
      },
      {
        id: "church-northside-requirement-2",
        name: "Meet with the local pastor",
        status: "Pending",
      },
      {
        id: "church-northside-requirement-3",
        name: "Complete membership application",
        status: "Not applicable",
      },
    ],
    outreachId: null,
  },
  {
    personId: "P-1005",
    firstVisitDate: "2026-10-11",
    regionId: "region-plaistow",
    churchId: "church-harlow",
    referralSource: "Walk-in",
    invitedBy: "",
    stage: "Contact Made",
    attendanceStatus: "withdrawn",
    attendanceHistory: [
      { id: "visit-1005-1", date: "2026-10-11", note: "Sunday service" },
      { id: "visit-1005-2", date: "2026-10-18", note: "Sunday service" },
    ],
    assignedToUserId: "user-2",
    followUpConsent: false,
    interestedInMembership: false,
    membershipDecision: "not-requested",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "Asked not to be contacted again.",
    requirements: getMembershipRequirements("church-harlow"),
    outreachId: null,
  },
  {
    personId: "P-1006",
    firstVisitDate: "2026-12-15",
    regionId: "region-bristol",
    churchId: "church-st-marks",
    referralSource: "Social media",
    invitedBy: "",
    stage: "First-time Visitor",
    attendanceStatus: "active",
    attendanceHistory: [
      { id: "visit-1006-1", date: "2026-12-15", note: "Evening service" },
    ],
    assignedToUserId: null,
    followUpConsent: false,
    interestedInMembership: false,
    membershipDecision: "not-requested",
    membershipDecisionDate: "",
    approvedByUserId: null,
    membershipNotes: "",
    requirements: getMembershipRequirements("church-st-marks"),
    outreachId: null,
  },
];

const sampleNewcomerPeople: Member[] = [
  {
    id: "P-1001",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Aisha",
    lastName: "Rahman",
    dateOfBirth: "1998-06-15",
    gender: "Female",
    maritalStatus: "Single",
    address: "9 Eastgate Avenue, Plaistow",
    email: "aisha.rahman@example.org",
    telephone: "+44 7700 900201",
    workArea: "Education",
    workStatus: "Employed",
    region: "Plaistow",
    localChurch: "Eastgate Chapel",
    churchRoles: [],
  },
  {
    id: "P-1002",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Lillian",
    lastName: "James",
    dateOfBirth: "1989-02-11",
    gender: "Female",
    maritalStatus: "Married",
    address: "14 Cedar Lane, Buckinghamshire",
    email: "lillian.james@example.org",
    telephone: "+44 7700 900202",
    workArea: "Healthcare",
    workStatus: "Employed",
    region: "Buckinghamshire",
    localChurch: "Grace Community Church",
    churchRoles: [],
  },
  {
    id: "P-1003",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Joseph",
    lastName: "Owusu",
    dateOfBirth: "1993-10-02",
    gender: "Male",
    maritalStatus: "Single",
    address: "82 Willow Street, Borough",
    email: "joseph.owusu@example.org",
    telephone: "+44 7700 900203",
    workArea: "Business",
    workStatus: "Employed",
    region: "Borough",
    localChurch: "New Hope Chapel",
    churchRoles: [],
  },
  {
    id: "P-1004",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Priya",
    lastName: "Shah",
    dateOfBirth: "1985-04-19",
    gender: "Female",
    maritalStatus: "Married",
    address: "33 Cedar Grove, Yorkshire",
    email: "priya.shah@example.org",
    telephone: "+44 7700 900204",
    workArea: "IT",
    workStatus: "Employed",
    region: "Yorkshire",
    localChurch: "Northside Fellowship",
    churchRoles: [],
  },
  {
    id: "P-1005",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Peter",
    lastName: "Cole",
    dateOfBirth: "1979-12-08",
    gender: "Male",
    maritalStatus: "Married",
    address: "1 Market Street, Plaistow",
    email: "peter.cole@example.org",
    telephone: "+44 7700 900205",
    workArea: "Other",
    workStatus: "Self-employed",
    region: "Plaistow",
    localChurch: "Harlow",
    churchRoles: [],
  },
  {
    id: "P-1006",
    joinedAt: "",
    recordStatus: "newcomer",
    firstName: "Mae",
    lastName: "King",
    dateOfBirth: "2001-08-03",
    gender: "Female",
    maritalStatus: "Single",
    address: "25 Orchard Road, Bristol",
    email: "mae.king@example.org",
    telephone: "+44 7700 900206",
    workArea: "Student",
    workStatus: "Student",
    region: "Bristol",
    localChurch: "St. Mark's Church",
    churchRoles: [],
  },
];

const sampleFollowUps: FollowUpRecord[] = [
  {
    id: "follow-up-1",
    personId: "P-1001",
    assignedToUserId: "user-4",
    dueDate: "2026-12-14",
    reminderDate: "2026-12-13",
    type: "Call",
    status: "Scheduled",
    outcome: "",
    notes: "Ask how Aisha found the Sunday service.",
    nextAction: "",
    nextActionDate: "",
  },
  {
    id: "follow-up-2",
    personId: "P-1002",
    assignedToUserId: "user-7",
    dueDate: "2026-12-18",
    reminderDate: "2026-12-17",
    type: "Visit",
    status: "Scheduled",
    outcome: "",
    notes: "Check in after the service.",
    nextAction: "",
    nextActionDate: "",
  },
  {
    id: "follow-up-3",
    personId: "P-1003",
    assignedToUserId: "user-6",
    dueDate: "2026-12-16",
    reminderDate: "2026-12-16",
    type: "Conversation",
    status: "Scheduled",
    outcome: "",
    notes: "Discuss membership orientation and next steps.",
    nextAction: "",
    nextActionDate: "",
  },
  {
    id: "follow-up-4",
    personId: "P-1004",
    assignedToUserId: "user-5",
    dueDate: "2026-12-20",
    reminderDate: "2026-12-19",
    type: "Visit",
    status: "Scheduled",
    outcome: "",
    notes: "Review membership application with the pastor.",
    nextAction: "",
    nextActionDate: "",
  },
  {
    id: "follow-up-5",
    personId: "P-1001",
    assignedToUserId: "user-4",
    dueDate: "2026-12-12",
    reminderDate: "",
    type: "Message",
    status: "Completed",
    outcome: "Replied and plans to attend again.",
    notes: "Sent a welcome message.",
    nextAction: "Call after next Sunday's service.",
    nextActionDate: "2026-12-20",
  },
];

const sampleOutreach: OutreachActivity[] = [
  {
    id: "outreach-1",
    name: "Plaistow Winter Food Drive",
    activityDate: "2026-12-10",
    location: "Eastgate community hall",
    regionId: "region-plaistow",
    churchId: "church-eastgate",
    participantUserIds: ["user-2", "user-4"],
    peopleReached: 38,
    newConverts: 3,
    agreedFollowUps: 2,
    convertPersonIds: ["P-1001"],
    followUpPersonIds: ["P-1001"],
  },
  {
    id: "outreach-2",
    name: "Buckinghamshire Community Open Day",
    activityDate: "2026-11-22",
    location: "Cedar Lane community garden",
    regionId: "region-buckinghamshire",
    churchId: "church-grace-community",
    participantUserIds: ["user-7"],
    peopleReached: 54,
    newConverts: 4,
    agreedFollowUps: 3,
    convertPersonIds: [],
    followUpPersonIds: [],
  },
];

type MemberStoreValue = {
  people: Member[];
  members: Member[];
  familyRelationships: FamilyRelationship[];
  regions: Region[];
  localChurches: LocalChurch[];
  users: AppUser[];
  currentUser: AppUser;
  setCurrentUserId: (id: string) => void;
  addMember: (input: MemberInput) => Member;
  updateMember: (id: string, input: MemberInput) => void;
  newcomers: NewcomerRecord[];
  followUps: FollowUpRecord[];
  outreachActivities: OutreachActivity[];
  addNewcomer: (input: NewcomerInput) => NewcomerRecord;
  updateNewcomer: (personId: string, input: NewcomerInput) => void;
  recordAttendance: (
    personId: string,
    date: string,
    note: string,
  ) => void;
  setAttendanceStatus: (
    personId: string,
    status: AttendanceStatus,
  ) => void;
  expressMembershipInterest: (personId: string) => void;
  updateMembershipRequirement: (
    personId: string,
    requirementId: string,
    status: MembershipRequirementStatus,
  ) => void;
  requestMembership: (personId: string) => void;
  decideMembership: (
    personId: string,
    decision: Exclude<MembershipDecision, "not-requested" | "pending">,
    date: string,
    notes: string,
  ) => void;
  addFollowUp: (input: FollowUpInput) => FollowUpRecord;
  updateFollowUp: (id: string, input: FollowUpInput) => void;
  addOutreachActivity: (input: OutreachActivityInput) => OutreachActivity;
  updateOutreachActivity: (
    id: string,
    input: OutreachActivityInput,
  ) => void;
  registerOutreachConvert: (
    activityId: string,
    input: OutreachConvertInput,
  ) => NewcomerRecord;
  addFamilyRelationship: (
    input: FamilyRelationshipInput,
  ) => FamilyRelationship;
  updateFamilyRelationship: (
    id: string,
    input: FamilyRelationshipInput,
  ) => void;
  removeFamilyRelationship: (id: string) => void;
  addUser: (input: AppUserInput) => AppUser;
  updateUser: (id: string, input: AppUserInput) => void;
  deactivateUser: (id: string) => void;
  reactivateUser: (id: string) => void;
  addRegion: (input: RegionInput) => Region;
  updateRegion: (id: string, input: RegionInput) => void;
  addChurch: (input: LocalChurchInput) => LocalChurch;
  updateChurch: (id: string, input: LocalChurchInput) => void;
};

const MemberStoreContext = createContext<MemberStoreValue | null>(null);

export function ChurchNetworkProvider({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState<Member[]>([
    ...sampleMembers,
    ...sampleNewcomerPeople,
  ]);
  const [familyRelationships, setFamilyRelationships] = useState<
    FamilyRelationship[]
  >([]);
  const [newcomers, setNewcomers] = useState(sampleNewcomers);
  const [followUps, setFollowUps] = useState(sampleFollowUps);
  const [outreachActivities, setOutreachActivities] = useState(sampleOutreach);
  const [regions, setRegions] = useState(sampleRegions);
  const [localChurches, setLocalChurches] = useState(sampleChurches);
  const [users, setUsers] = useState(sampleUsers);
  const [currentUserId, setCurrentUserId] = useState("user-1");
  const [nextMemberNumber, setNextMemberNumber] = useState(1043);
  const [nextPersonNumber, setNextPersonNumber] = useState(1007);
  const [nextFamilyRelationshipNumber, setNextFamilyRelationshipNumber] =
    useState(1);
  const [nextFollowUpNumber, setNextFollowUpNumber] = useState(6);
  const [nextOutreachNumber, setNextOutreachNumber] = useState(3);
  const [nextRegionNumber, setNextRegionNumber] = useState(8);
  const [nextChurchNumber, setNextChurchNumber] = useState(18);
  const [nextUserNumber, setNextUserNumber] = useState(8);
  const currentUser =
    users.find((user) => user.id === currentUserId && user.active) ??
    users.find((user) => user.active) ??
    sampleUsers[0];
  const visibleNewcomers = newcomers.filter((newcomer) =>
    userCanAccessLocation(
      currentUser,
      newcomer.regionId,
      newcomer.churchId,
      regions,
      localChurches,
    ),
  );
  const visibleNewcomerIds = new Set(
    visibleNewcomers.map((newcomer) => newcomer.personId),
  );
  const newcomerByPersonId = new Map(
    newcomers.map((newcomer) => [newcomer.personId, newcomer]),
  );
  const visiblePeople = people.filter((person) => {
    const newcomer = newcomerByPersonId.get(person.id);
    const regionId =
      newcomer?.regionId ??
      regions.find((region) => region.name === person.region)?.id;
    const churchId =
      newcomer?.churchId ??
      localChurches.find(
        (church) =>
          church.name === person.localChurch && church.regionId === regionId,
      )?.id;
    return Boolean(
      regionId &&
        churchId &&
        userCanAccessLocation(
          currentUser,
          regionId,
          churchId,
          regions,
          localChurches,
        ),
    );
  });
  const members = visiblePeople.filter(
    (person) => person.recordStatus === "member",
  );
  const visibleFollowUps = followUps.filter((followUp) =>
    visibleNewcomerIds.has(followUp.personId),
  );
  const visibleOutreachActivities = outreachActivities.filter((activity) =>
    userCanAccessLocation(
      currentUser,
      activity.regionId,
      activity.churchId,
      regions,
      localChurches,
    ),
  );

  function selectCurrentUser(id: string) {
    if (!users.some((user) => user.id === id && user.active)) {
      throw new UserManagementError("Choose an active sample user.");
    }
    setCurrentUserId(id);
  }

  function ensureLocationAccess(regionId: string, churchId: string) {
    if (
      !userCanAccessLocation(
        currentUser,
        regionId,
        churchId,
        regions,
        localChurches,
      )
    ) {
      throw new OutreachManagementError(
        "You do not have access to manage records for this region or church.",
      );
    }
  }

  function ensureMemberLocationAccess(regionName: string, churchName: string) {
    const region = regions.find((item) => item.name === regionName);
    const church = localChurches.find(
      (item) => item.name === churchName && item.regionId === region?.id,
    );
    if (!region || !church) {
      throw new OutreachManagementError(
        "Choose a local church that belongs to the selected region.",
      );
    }
    ensureLocationAccess(region.id, church.id);
  }

  function ensureAssigneeAccess(
    assignedToUserId: string,
    regionId: string,
    churchId: string,
  ) {
    const assignee = users.find(
      (user) => user.id === assignedToUserId && user.active,
    );
    if (
      !assignee ||
      !userCanAccessLocation(
        assignee,
        regionId,
        churchId,
        regions,
        localChurches,
      )
    ) {
      throw new OutreachManagementError(
        "Choose an active team member assigned to this church or region.",
      );
    }
  }

  function getDuplicatePersonByContact(
    email: string,
    telephone: string,
    excludedPersonId?: string,
  ) {
    const normalizedEmail = email.trim().toLocaleLowerCase();
    const normalizedTelephone = telephone.replace(/\D/g, "");
    return people.find((person) => {
      if (person.id === excludedPersonId) return false;
      const emailMatches =
        normalizedEmail &&
        person.email.toLocaleLowerCase() === normalizedEmail;
      const existingTelephone = person.telephone.replace(/\D/g, "");
      const telephoneMatches =
        normalizedTelephone &&
        existingTelephone === normalizedTelephone;
      return emailMatches || telephoneMatches;
    });
  }

  function getNewcomerOrThrow(personId: string) {
    const newcomer = newcomers.find((record) => record.personId === personId);
    if (!newcomer) {
      throw new OutreachManagementError("This newcomer record could not be found.");
    }
    return newcomer;
  }

  function validateNewcomerInput(
    input: NewcomerInput,
    excludedPersonId?: string,
  ) {
    const firstName = input.person.firstName.trim();
    const lastName = input.person.lastName.trim();
    const email = input.person.email?.trim() ?? "";
    const telephone = input.person.telephone?.trim() ?? "";
    if (!firstName || !lastName || (!email && !telephone)) {
      throw new OutreachManagementError(
        "Enter the visitor's first and last name and at least one contact method.",
      );
    }
    const duplicate = getDuplicatePersonByContact(
      email,
      telephone,
      excludedPersonId,
    );
    if (duplicate) {
      throw new OutreachManagementError(
        "A record with those contact details already exists. Open the existing record if it is in your scope.",
      );
    }
    const visitDate = new Date(`${input.firstVisitDate}T00:00:00Z`);
    if (
      Number.isNaN(visitDate.getTime()) ||
      visitDate.toISOString().slice(0, 10) !== input.firstVisitDate
    ) {
      throw new OutreachManagementError("Enter a valid first visit date.");
    }
    const region = regions.find((item) => item.id === input.regionId);
    const church = localChurches.find((item) => item.id === input.churchId);
    if (!region || !church || church.regionId !== region.id) {
      throw new OutreachManagementError(
        "Choose a local church that belongs to the selected region.",
      );
    }
    ensureLocationAccess(input.regionId, input.churchId);
    if (input.invitedByMemberId) {
      const inviter = people.find(
        (person) =>
          person.id === input.invitedByMemberId &&
          person.recordStatus === "member",
      );
      const inviterRegion = inviter
        ? regions.find((item) => item.name === inviter.region)
        : undefined;
      const inviterChurch = inviter
        ? localChurches.find(
            (item) =>
              item.name === inviter.localChurch &&
              item.regionId === inviterRegion?.id,
          )
        : undefined;
      const existingLink = excludedPersonId
        ? newcomers.some(
            (record) =>
              record.personId === excludedPersonId &&
              record.invitedByMemberId === input.invitedByMemberId,
          )
        : false;
      if (
        !inviter ||
        !inviterRegion ||
        !inviterChurch ||
        inviterRegion.id !== input.regionId ||
        (!userCanAccessLocation(
          currentUser,
          inviterRegion.id,
          inviterChurch.id,
          regions,
          localChurches,
        ) &&
          !existingLink)
      ) {
        throw new OutreachManagementError(
          "Choose an existing member from the selected region within your access scope.",
        );
      }
    }
    if (input.assignedToUserId) {
      ensureAssigneeAccess(
        input.assignedToUserId,
        input.regionId,
        input.churchId,
      );
    }
    if (
      input.outreachId &&
      !outreachActivities.some((activity) => activity.id === input.outreachId)
    ) {
      throw new OutreachManagementError(
        "Choose an existing outreach activity.",
      );
    }
  }

  function addMember(input: MemberInput) {
    ensureMemberLocationAccess(input.region, input.localChurch);
    const duplicate = getDuplicatePersonByContact(
      input.email,
      input.telephone,
    );
    if (duplicate) {
      throw new OutreachManagementError(
        duplicate.recordStatus === "newcomer"
          ? "A newcomer with those contact details already exists. Complete their membership progression instead of creating another record."
          : "A member with those contact details already exists.",
      );
    }
    const member = {
      ...input,
      id: `MEM-${nextMemberNumber}`,
      joinedAt: getLocalDateString(new Date()),
      recordStatus: "member" as const,
    };
    setPeople((current) => [member, ...current]);
    setNextMemberNumber((current) => current + 1);
    return member;
  }

  function updateMember(id: string, input: MemberInput) {
    const existing = members.find((member) => member.id === id);
    if (!existing) {
      throw new Error(`Member ${id} was not found.`);
    }
    ensureMemberLocationAccess(input.region, input.localChurch);
    const duplicate = getDuplicatePersonByContact(
      input.email,
      input.telephone,
      id,
    );
    if (duplicate) {
      throw new OutreachManagementError(
        "A record with those contact details already exists.",
      );
    }
    setPeople((current) =>
      current.map((person) =>
        person.id === id
          ? {
              ...input,
              id,
              joinedAt: person.joinedAt,
              recordStatus: person.recordStatus,
            }
          : person,
      ),
    );
  }

  function addNewcomer(input: NewcomerInput) {
    validateNewcomerInput(input);
    const region = regions.find((item) => item.id === input.regionId)!;
    const church = localChurches.find((item) => item.id === input.churchId)!;
    const personId = `P-${nextPersonNumber}`;
    const person: Member = {
      id: personId,
      joinedAt: "",
      recordStatus: "newcomer",
      firstName: input.person.firstName.trim(),
      lastName: input.person.lastName.trim(),
      dateOfBirth: input.person.dateOfBirth ?? "",
      gender: input.person.gender ?? "",
      maritalStatus: input.person.maritalStatus ?? "",
      address: input.person.address ?? "",
      email: input.person.email?.trim() ?? "",
      telephone: input.person.telephone?.trim() ?? "",
      workArea: input.person.workArea ?? "",
      workStatus: input.person.workStatus ?? "",
      region: region.name,
      localChurch: church.name,
      churchRoles: input.person.churchRoles ?? [],
    };
    const newcomer: NewcomerRecord = {
      personId,
      firstVisitDate: input.firstVisitDate,
      regionId: input.regionId,
      churchId: input.churchId,
      referralSource: input.referralSource,
      invitedBy: input.invitedByMemberId ? "" : input.invitedBy.trim(),
      invitedByMemberId: input.invitedByMemberId ?? null,
      stage: input.stage ?? "First-time Visitor",
      attendanceStatus: input.attendanceStatus ?? "active",
      attendanceHistory: [
        {
          id: `visit-${personId}-1`,
          date: input.firstVisitDate,
          note: "First visit",
        },
      ],
      assignedToUserId: input.assignedToUserId ?? null,
      followUpConsent: input.followUpConsent ?? false,
      interestedInMembership: false,
      membershipDecision: "not-requested",
      membershipDecisionDate: "",
      approvedByUserId: null,
      membershipNotes: "",
      requirements: getMembershipRequirements(input.churchId),
      outreachId: input.outreachId ?? null,
    };
    setPeople((current) => [...current, person]);
    setNewcomers((current) => [...current, newcomer]);
    setNextPersonNumber((current) => current + 1);
    return newcomer;
  }

  function updateNewcomer(personId: string, input: NewcomerInput) {
    const newcomer = getNewcomerOrThrow(personId);
    const person = people.find((item) => item.id === personId);
    if (!person) {
      throw new OutreachManagementError("The visitor's person record is missing.");
    }
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    validateNewcomerInput(input, personId);
    const region = regions.find((item) => item.id === input.regionId)!;
    const church = localChurches.find((item) => item.id === input.churchId)!;
    setPeople((current) =>
      current.map((item) =>
        item.id === personId
          ? {
              ...item,
              ...input.person,
              id: personId,
              joinedAt: item.joinedAt,
              recordStatus: item.recordStatus,
              firstName: input.person.firstName.trim(),
              lastName: input.person.lastName.trim(),
              dateOfBirth: input.person.dateOfBirth ?? "",
              gender: input.person.gender ?? "",
              maritalStatus: input.person.maritalStatus ?? "",
              address: input.person.address ?? "",
              email: input.person.email?.trim() ?? "",
              telephone: input.person.telephone?.trim() ?? "",
              workArea: input.person.workArea ?? "",
              workStatus: input.person.workStatus ?? "",
              region: region.name,
              localChurch: church.name,
              churchRoles: input.person.churchRoles ?? [],
            }
          : item,
      ),
    );
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              firstVisitDate: input.firstVisitDate,
              attendanceHistory: record.attendanceHistory.map(
                (attendance, index) =>
                  index === 0
                    ? { ...attendance, date: input.firstVisitDate }
                    : attendance,
              ),
              regionId: input.regionId,
              churchId: input.churchId,
              referralSource: input.referralSource,
              invitedBy: input.invitedByMemberId ? "" : input.invitedBy.trim(),
              invitedByMemberId: input.invitedByMemberId ?? null,
              stage: input.stage ?? record.stage,
              attendanceStatus:
                input.attendanceStatus ?? record.attendanceStatus,
              assignedToUserId:
                input.assignedToUserId !== undefined
                  ? input.assignedToUserId
                  : record.assignedToUserId,
              followUpConsent:
                input.followUpConsent ?? record.followUpConsent,
              outreachId:
                input.outreachId !== undefined
                  ? input.outreachId
                  : record.outreachId,
              requirements:
                record.churchId === input.churchId
                  ? record.requirements
                  : getMembershipRequirements(input.churchId),
            }
          : record,
      ),
    );
  }

  function recordAttendance(personId: string, date: string, note: string) {
    const newcomer = getNewcomerOrThrow(personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    if (!isValidDate(date)) {
      throw new OutreachManagementError("Enter a valid attendance date.");
    }
    const historyRecord = {
      id: `visit-${personId}-${newcomer.attendanceHistory.length + 1}`,
      date,
      note: note.trim(),
    };
    const nextHistory = [...newcomer.attendanceHistory, historyRecord];
    const currentStageIndex = newcomerStages.indexOf(newcomer.stage);
    const regularAttendanceIndex = newcomerStages.indexOf(
      "Attending Regularly",
    );
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              attendanceHistory: nextHistory,
              attendanceStatus: "active",
              stage:
                nextHistory.length >= 3 && currentStageIndex < regularAttendanceIndex
                  ? "Attending Regularly"
                  : record.stage,
            }
          : record,
      ),
    );
  }

  function setAttendanceStatus(
    personId: string,
    status: AttendanceStatus,
  ) {
    const newcomer = getNewcomerOrThrow(personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    if (!["active", "stopped", "withdrawn"].includes(status)) {
      throw new OutreachManagementError(
        "Choose a valid attendance status.",
      );
    }
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? { ...record, attendanceStatus: status }
          : record,
      ),
    );
  }

  function expressMembershipInterest(personId: string) {
    const newcomer = getNewcomerOrThrow(personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              interestedInMembership: true,
              stage:
                newcomerStages.indexOf(record.stage) <
                newcomerStages.indexOf("Interested in Membership")
                  ? "Interested in Membership"
                  : record.stage,
            }
          : record,
      ),
    );
  }

  function updateMembershipRequirement(
    personId: string,
    requirementId: string,
    status: MembershipRequirementStatus,
  ) {
    const newcomer = getNewcomerOrThrow(personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    if (!["Completed", "Pending", "Not applicable"].includes(status)) {
      throw new OutreachManagementError(
        "Choose a valid membership requirement status.",
      );
    }
    if (!newcomer.requirements.some((item) => item.id === requirementId)) {
      throw new OutreachManagementError(
        "This membership requirement could not be found.",
      );
    }
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              requirements: record.requirements.map((requirement) =>
                requirement.id === requirementId
                  ? { ...requirement, status }
                  : requirement,
              ),
            }
          : record,
      ),
    );
  }

  function requestMembership(personId: string) {
    const newcomer = getNewcomerOrThrow(personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    if (!newcomer.interestedInMembership) {
      throw new OutreachManagementError(
        "Record the person's interest before starting membership review.",
      );
    }
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              stage: "Membership Process",
              membershipDecision: "pending",
            }
          : record,
      ),
    );
  }

  function decideMembership(
    personId: string,
    decision: Exclude<MembershipDecision, "not-requested" | "pending">,
    date: string,
    notes: string,
  ) {
    const newcomer = getNewcomerOrThrow(personId);
    if (newcomer.membershipDecision !== "pending") {
      throw new OutreachManagementError(
        "Only a membership request awaiting review can be decided.",
      );
    }
    if (
      !canApproveMembership(
        currentUser,
        newcomer.regionId,
        newcomer.churchId,
        regions,
        localChurches,
      )
    ) {
      throw new OutreachManagementError(
        "Only an authorised church leader can decide this membership request.",
      );
    }
    const decisionDate = new Date(`${date}T00:00:00Z`);
    if (
      Number.isNaN(decisionDate.getTime()) ||
      decisionDate.toISOString().slice(0, 10) !== date
    ) {
      throw new OutreachManagementError("Enter a valid membership decision date.");
    }
    if (
      !["approved", "deferred", "declined"].includes(decision) ||
      (decision === "approved" &&
        newcomer.requirements.some(
          (requirement) => requirement.status === "Pending",
        ))
    ) {
      throw new OutreachManagementError(
        decision === "approved"
          ? "Complete or mark not applicable all membership requirements before approval."
          : "Choose a valid membership decision.",
      );
    }
    if (decision === "approved") {
      setPeople((current) =>
        current.map((person) =>
          person.id === personId
            ? {
                ...person,
                joinedAt: date,
                recordStatus: "member",
              }
            : person,
        ),
      );
    }
    setNewcomers((current) =>
      current.map((record) =>
        record.personId === personId
          ? {
              ...record,
              membershipDecision: decision,
              membershipDecisionDate: date,
              approvedByUserId:
                decision === "approved" ? currentUser.id : null,
              membershipNotes: notes.trim(),
            }
          : record,
      ),
    );
  }

  function validateFollowUpInput(input: FollowUpInput) {
    const newcomer = getNewcomerOrThrow(input.personId);
    ensureLocationAccess(newcomer.regionId, newcomer.churchId);
    ensureAssigneeAccess(
      input.assignedToUserId,
      newcomer.regionId,
      newcomer.churchId,
    );
    if (!isValidDate(input.dueDate)) {
      throw new OutreachManagementError("Enter a valid follow-up date.");
    }
    if (input.reminderDate && !isValidDate(input.reminderDate)) {
      throw new OutreachManagementError("Enter a valid reminder date.");
    }
    if (input.nextActionDate && !isValidDate(input.nextActionDate)) {
      throw new OutreachManagementError("Enter a valid next-action date.");
    }
    if (
      !["Call", "Visit", "Message", "Conversation"].includes(input.type) ||
      !["Scheduled", "Completed", "Cancelled"].includes(input.status)
    ) {
      throw new OutreachManagementError(
        "Choose a valid follow-up type and status.",
      );
    }
    return newcomer;
  }

  function addFollowUp(input: FollowUpInput) {
    const newcomer = validateFollowUpInput(input);
    const followUp: FollowUpRecord = {
      ...input,
      id: `follow-up-${nextFollowUpNumber}`,
      outcome: input.outcome.trim(),
      notes: input.notes.trim(),
      nextAction: input.nextAction.trim(),
    };
    setFollowUps((current) => [...current, followUp]);
    setNextFollowUpNumber((current) => current + 1);
    if (
      input.status === "Completed" &&
      newcomerStages.indexOf(newcomer.stage) <
        newcomerStages.indexOf("Contact Made")
    ) {
      setNewcomers((current) =>
        current.map((record) =>
          record.personId === input.personId
            ? { ...record, stage: "Contact Made" }
            : record,
        ),
      );
    }
    return followUp;
  }

  function updateFollowUp(id: string, input: FollowUpInput) {
    const existing = followUps.find((record) => record.id === id);
    if (!existing) {
      throw new OutreachManagementError("This follow-up could not be found.");
    }
    const originalNewcomer = getNewcomerOrThrow(existing.personId);
    ensureLocationAccess(originalNewcomer.regionId, originalNewcomer.churchId);
    const newcomer = validateFollowUpInput(input);
    setFollowUps((current) =>
      current.map((record) =>
        record.id === id
          ? {
              ...input,
              id,
              outcome: input.outcome.trim(),
              notes: input.notes.trim(),
              nextAction: input.nextAction.trim(),
            }
          : record,
      ),
    );
    if (
      input.status === "Completed" &&
      newcomerStages.indexOf(newcomer.stage) <
        newcomerStages.indexOf("Contact Made")
    ) {
      setNewcomers((current) =>
        current.map((record) =>
          record.personId === input.personId
            ? { ...record, stage: "Contact Made" }
            : record,
        ),
      );
    }
  }

  function validateOutreachInput(input: OutreachActivityInput) {
    const region = regions.find((item) => item.id === input.regionId);
    const church = localChurches.find((item) => item.id === input.churchId);
    if (!input.name.trim() || !input.location.trim()) {
      throw new OutreachManagementError(
        "Enter an outreach name and location.",
      );
    }
    if (!isValidDate(input.activityDate)) {
      throw new OutreachManagementError("Enter a valid outreach date.");
    }
    if (!region || !church || church.regionId !== region.id) {
      throw new OutreachManagementError(
        "Choose a local church that belongs to the selected region.",
      );
    }
    ensureLocationAccess(input.regionId, input.churchId);
    for (const count of [
      input.peopleReached,
      input.newConverts,
      input.agreedFollowUps,
    ]) {
      if (!Number.isInteger(count) || count < 0) {
        throw new OutreachManagementError(
          "Outreach totals must be zero or a positive whole number.",
        );
      }
    }
    for (const participantId of input.participantUserIds) {
      ensureAssigneeAccess(participantId, input.regionId, input.churchId);
    }
  }

  function addOutreachActivity(input: OutreachActivityInput) {
    validateOutreachInput(input);
    const activity: OutreachActivity = {
      ...input,
      id: `outreach-${nextOutreachNumber}`,
      name: input.name.trim(),
      location: input.location.trim(),
      convertPersonIds: [],
      followUpPersonIds: [],
    };
    setOutreachActivities((current) => [...current, activity]);
    setNextOutreachNumber((current) => current + 1);
    return activity;
  }

  function updateOutreachActivity(
    id: string,
    input: OutreachActivityInput,
  ) {
    const existing = outreachActivities.find((activity) => activity.id === id);
    if (!existing) {
      throw new OutreachManagementError(
        "This outreach activity could not be found.",
      );
    }
    ensureLocationAccess(existing.regionId, existing.churchId);
    validateOutreachInput(input);
    if (
      input.newConverts < existing.convertPersonIds.length ||
      input.agreedFollowUps < existing.followUpPersonIds.length
    ) {
      throw new OutreachManagementError(
        "Totals cannot be lower than the converts and follow-ups already registered.",
      );
    }
    setOutreachActivities((current) =>
      current.map((activity) =>
        activity.id === id
          ? {
              ...input,
              id,
              name: input.name.trim(),
              location: input.location.trim(),
              convertPersonIds: activity.convertPersonIds,
              followUpPersonIds: activity.followUpPersonIds,
            }
          : activity,
      ),
    );
  }

  function registerOutreachConvert(
    activityId: string,
    input: OutreachConvertInput,
  ) {
    const activity = outreachActivities.find(
      (record) => record.id === activityId,
    );
    if (!activity) {
      throw new OutreachManagementError(
        "This outreach activity could not be found.",
      );
    }
    ensureLocationAccess(activity.regionId, activity.churchId);
    if (
      input.followUpConsent &&
      (!input.assignedToUserId || !isValidDate(input.followUpDate))
    ) {
      throw new OutreachManagementError(
        "Assign the convert and set a follow-up date when follow-up is agreed.",
      );
    }
    const newcomer = addNewcomer({
      person: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        telephone: input.telephone,
        churchRoles: [],
      },
      firstVisitDate: activity.activityDate,
      regionId: activity.regionId,
      churchId: activity.churchId,
      referralSource: "Evangelism outreach",
      invitedBy: "",
      stage: input.followUpConsent
        ? "Follow-up Required"
        : "First-time Visitor",
      assignedToUserId: input.assignedToUserId,
      followUpConsent: input.followUpConsent,
      outreachId: activity.id,
    });
    if (input.followUpConsent) {
      const followUp: FollowUpRecord = {
        id: `follow-up-${nextFollowUpNumber}`,
        personId: newcomer.personId,
        assignedToUserId: input.assignedToUserId!,
        dueDate: input.followUpDate,
        reminderDate: "",
        type: "Call",
        status: "Scheduled",
        outcome: "",
        notes: `Follow-up agreed during ${activity.name}.`,
        nextAction: "",
        nextActionDate: "",
      };
      setFollowUps((current) => [...current, followUp]);
      setNextFollowUpNumber((current) => current + 1);
    }
    setOutreachActivities((current) =>
      current.map((record) =>
        record.id === activity.id
          ? {
              ...record,
              newConverts: Math.max(
                record.newConverts,
                record.convertPersonIds.length + 1,
              ),
              agreedFollowUps: input.followUpConsent
                ? Math.max(
                    record.agreedFollowUps,
                    record.followUpPersonIds.length + 1,
                  )
                : record.agreedFollowUps,
              convertPersonIds: [
                ...record.convertPersonIds,
                newcomer.personId,
              ],
              followUpPersonIds: input.followUpConsent
                ? [...record.followUpPersonIds, newcomer.personId]
                : record.followUpPersonIds,
            }
          : record,
      ),
    );
    return newcomer;
  }

  function validateFamilyRelationship(
    input: FamilyRelationshipInput,
    excludedId?: string,
  ) {
    if (input.memberId === input.relatedMemberId) {
      throw new FamilyRelationshipError(
        "A member cannot have a family relationship with themselves.",
      );
    }
    if (
      !members.some((member) => member.id === input.memberId) ||
      !members.some((member) => member.id === input.relatedMemberId)
    ) {
      throw new FamilyRelationshipError(
        "Choose two existing members for this relationship.",
      );
    }
    if (
      !["spouse", "parent", "child", "other"].includes(input.type)
    ) {
      throw new FamilyRelationshipError(
        "Choose a valid family relationship type.",
      );
    }
    if (input.type === "other" && !input.description.trim()) {
      throw new FamilyRelationshipError(
        "Describe the other family relationship.",
      );
    }

    const memberPair = [input.memberId, input.relatedMemberId].sort().join(":");
    const duplicate = familyRelationships.some((relationship) => {
      if (relationship.id === excludedId) return false;
      const existingPair = [
        relationship.memberId,
        relationship.relatedMemberId,
      ]
        .sort()
        .join(":");
      return existingPair === memberPair;
    });
    if (duplicate) {
      throw new FamilyRelationshipError(
        "These members already have a family relationship linked.",
      );
    }
  }

  function addFamilyRelationship(input: FamilyRelationshipInput) {
    validateFamilyRelationship(input);
    const relationship = {
      ...input,
      description: input.description.trim(),
      id: `family-${nextFamilyRelationshipNumber}`,
    };
    setFamilyRelationships((current) => [...current, relationship]);
    setNextFamilyRelationshipNumber((current) => current + 1);
    return relationship;
  }

  function updateFamilyRelationship(
    id: string,
    input: FamilyRelationshipInput,
  ) {
    if (!familyRelationships.some((relationship) => relationship.id === id)) {
      throw new FamilyRelationshipError(
        "This family relationship could not be found.",
      );
    }
    validateFamilyRelationship(input, id);
    setFamilyRelationships((current) =>
      current.map((relationship) =>
        relationship.id === id
          ? { ...input, description: input.description.trim(), id }
          : relationship,
      ),
    );
  }

  function removeFamilyRelationship(id: string) {
    if (!familyRelationships.some((relationship) => relationship.id === id)) {
      throw new FamilyRelationshipError(
        "This family relationship could not be found.",
      );
    }
    setFamilyRelationships((current) =>
      current.filter((relationship) => relationship.id !== id),
    );
  }

  function validateUserInput(input: AppUserInput, excludedId?: string) {
    if (!input.name.trim() || !input.email.trim()) {
      throw new UserManagementError("Enter a name and email address.");
    }
    if (!userRoles.includes(input.role)) {
      throw new UserManagementError("Choose a valid user role.");
    }
    if (
      users.some(
        (user) =>
          user.id !== excludedId &&
          user.email.toLocaleLowerCase() === input.email.trim().toLocaleLowerCase(),
      )
    ) {
      throw new UserManagementError(
        "A user with this email address already exists.",
      );
    }

    const isRegionalRole =
      input.role === "Regional Overseer" ||
      input.role === "Regional Administrator";
    const isChurchRole =
      input.role === "Local Church Pastor" ||
      input.role === "Local Church Administrator";

    if (input.role === "National Administrator") {
      if (input.regionId || input.churchId) {
        throw new UserManagementError(
          "National Administrators have access to all regions and churches; no specific assignment is needed.",
        );
      }
      return;
    }

    if (isRegionalRole) {
      if (
        !input.regionId ||
        !regions.some((region) => region.id === input.regionId) ||
        input.churchId
      ) {
        throw new UserManagementError(
          "Assign regional users to one existing region only.",
        );
      }
      return;
    }

    if (
      isChurchRole &&
      (!input.churchId ||
        !localChurches.some((church) => church.id === input.churchId) ||
        input.regionId)
    ) {
      throw new UserManagementError(
        "Assign local church users to one existing church only.",
      );
    }
  }

  function addUser(input: AppUserInput) {
    validateUserInput(input);
    const user: AppUser = {
      ...input,
      name: input.name.trim(),
      email: input.email.trim(),
      id: `user-${nextUserNumber}`,
      active: true,
    };
    setUsers((current) => [...current, user]);
    setNextUserNumber((current) => current + 1);
    return user;
  }

  function updateUser(id: string, input: AppUserInput) {
    if (!users.some((user) => user.id === id)) {
      throw new UserManagementError("This user could not be found.");
    }
    validateUserInput(input, id);
    setUsers((current) =>
      current.map((user) =>
        user.id === id
          ? {
              ...input,
              name: input.name.trim(),
              email: input.email.trim(),
              id,
              active: user.active,
            }
          : user,
      ),
    );
  }

  function deactivateUser(id: string) {
    if (!users.some((user) => user.id === id)) {
      throw new UserManagementError("This user could not be found.");
    }
    if (id === currentUserId) {
      throw new UserManagementError(
        "Switch the demo role before deactivating the selected user.",
      );
    }
    setUsers((current) =>
      current.map((user) => (user.id === id ? { ...user, active: false } : user)),
    );
  }

  function reactivateUser(id: string) {
    if (!users.some((user) => user.id === id)) {
      throw new UserManagementError("This user could not be found.");
    }
    setUsers((current) =>
      current.map((user) => (user.id === id ? { ...user, active: true } : user)),
    );
  }

  function addRegion(input: RegionInput) {
    const region = { ...input, id: `region-${nextRegionNumber}` };
    setRegions((current) => [...current, region]);
    setNextRegionNumber((current) => current + 1);
    return region;
  }

  function updateRegion(id: string, input: RegionInput) {
    const region = regions.find((record) => record.id === id);
    if (!region) throw new Error(`Region ${id} was not found.`);

    setRegions((current) =>
      current.map((record) => (record.id === id ? { ...input, id } : record)),
    );
    setPeople((current) =>
      current.map((person) =>
        person.region === region.name
          ? { ...person, region: input.name }
          : person,
      ),
    );
  }

  function addChurch(input: LocalChurchInput) {
    if (!regions.some((region) => region.id === input.regionId)) {
      throw new Error("A local church must belong to an existing region.");
    }
    const church = { ...input, id: `church-${nextChurchNumber}` };
    setLocalChurches((current) => [...current, church]);
    setNextChurchNumber((current) => current + 1);
    return church;
  }

  function updateChurch(id: string, input: LocalChurchInput) {
    const church = localChurches.find((record) => record.id === id);
    if (!church) throw new Error(`Local church ${id} was not found.`);
    const previousRegionName = regions.find(
      (region) => region.id === church.regionId,
    )?.name;
    const nextRegionName = regions.find(
      (region) => region.id === input.regionId,
    )?.name;
    if (!previousRegionName || !nextRegionName) {
      throw new Error("A local church must belong to an existing region.");
    }

    setLocalChurches((current) =>
      current.map((record) => (record.id === id ? { ...input, id } : record)),
    );
    setPeople((current) =>
      current.map((person) =>
        person.localChurch === church.name &&
        person.region === previousRegionName
          ? {
              ...person,
              localChurch: input.name,
              region: nextRegionName,
            }
          : person,
      ),
    );
    setNewcomers((current) =>
      current.map((record) =>
        record.churchId === id
          ? { ...record, regionId: input.regionId }
          : record,
      ),
    );
  }

  return (
    <MemberStoreContext.Provider
      value={{
        people: visiblePeople,
        members,
        familyRelationships,
        regions,
        localChurches,
        users,
        currentUser,
        setCurrentUserId: selectCurrentUser,
        addMember,
        updateMember,
        newcomers: visibleNewcomers,
        followUps: visibleFollowUps,
        outreachActivities: visibleOutreachActivities,
        addNewcomer,
        updateNewcomer,
        recordAttendance,
        setAttendanceStatus,
        expressMembershipInterest,
        updateMembershipRequirement,
        requestMembership,
        decideMembership,
        addFollowUp,
        updateFollowUp,
        addOutreachActivity,
        updateOutreachActivity,
        registerOutreachConvert,
        addFamilyRelationship,
        updateFamilyRelationship,
        removeFamilyRelationship,
        addUser,
        updateUser,
        deactivateUser,
        reactivateUser,
        addRegion,
        updateRegion,
        addChurch,
        updateChurch,
      }}
    >
      {children}
    </MemberStoreContext.Provider>
  );
}

export function useChurchNetwork() {
  const store = useContext(MemberStoreContext);
  if (!store) {
    throw new Error(
      "useChurchNetwork must be used within a ChurchNetworkProvider.",
    );
  }
  return store;
}
