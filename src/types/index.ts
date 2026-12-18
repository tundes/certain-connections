export type Role = "Member" | "Admin";

export type AdminScope =
  | "National Administrator"
  | "Regional Administrator"
  | "Local Church Administrator";

export type MemberStatus = "Active" | "Pending" | "Inactive";
export type VerificationStatus = "Verified" | "Pending Verification";
export type TransferStatus = "Pending" | "Approved" | "Rejected" | "Completed";

export type Region = {
  id: string;
  name: string;
  headquarters?: string;
  verification: VerificationStatus;
  note?: string;
};

export type Church = {
  id: string;
  name: string;
  location: string;
  regionId: string;
  region: string;
  verification: VerificationStatus;
  note?: string;
};

export type Member = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  city: string;
  postcode: string;
  country: "England" | "Scotland" | "Wales" | "Northern Ireland";
  region: string;
  church: string;
  regionId: string;
  churchId: string;
  status: MemberStatus;
  joined: string;
  transferHistory: Array<{
    fromChurch: string;
    toChurch: string;
    date: string;
  }>;
};

export type Transfer = {
  id: string;
  memberId: string;
  fromChurch: string;
  toChurch: string;
  fromChurchId?: string;
  toChurchId?: string;
  reason: string;
  status: TransferStatus;
  requestedAt: string;
};

export type AdminFeatureKind = "events" | "newcomers" | "follow-ups" | "outreach";
export type AdminFeatureStatus =
  | "Upcoming"
  | "Completed"
  | "Cancelled"
  | "First-time Visitor"
  | "Follow-up Required"
  | "Contact Made"
  | "Attending Regularly"
  | "Interested in Membership"
  | "Membership Process"
  | "Scheduled";

type ScopedFeatureRecord = {
  id: string;
  regionId: string;
  churchId: string;
};

export type ChurchEvent = ScopedFeatureRecord & {
  title: string;
  date: string;
  venue: string;
  category: string;
  description: string;
  status: "Upcoming" | "Completed" | "Cancelled";
};

export type Newcomer = ScopedFeatureRecord & {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  firstVisitDate: string;
  referralSource: string;
  followUpConsent: boolean;
  stage: Exclude<AdminFeatureStatus, "Upcoming" | "Completed" | "Cancelled" | "Scheduled">;
};

export type FollowUp = ScopedFeatureRecord & {
  subject: string;
  contactName: string;
  dueDate: string;
  type: "Call" | "Visit" | "Message" | "Conversation";
  notes: string;
  status: "Scheduled" | "Completed" | "Cancelled";
};

export type OutreachActivity = ScopedFeatureRecord & {
  name: string;
  date: string;
  location: string;
  peopleReached: number;
  newConverts: number;
  agreedFollowUps: number;
};

export type SessionUser = {
  id: string;
  role: Role;
  adminScope: AdminScope;
  authSource?: "demo" | "supabase";
  memberId?: string;
  memberStatus?: MemberStatus;
  assignedRegionId?: string;
  assignedChurchId?: string;
};
