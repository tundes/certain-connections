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

export type SessionUser = {
  id: string;
  role: Role;
  adminScope: AdminScope;
  memberId?: string;
  assignedRegionId?: string;
  assignedChurchId?: string;
};
