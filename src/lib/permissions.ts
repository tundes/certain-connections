import type {
  AdminScope,
  Church,
  Member,
  SessionUser,
  Transfer,
} from "@/types";

export function canViewMember(user: SessionUser, member: Member) {
  if (user.role === "Member") return user.memberId === member.id;
  if (user.adminScope === "National Administrator") return true;
  if (user.adminScope === "Regional Administrator") {
    return !!user.assignedRegionId && member.regionId === user.assignedRegionId;
  }
  return !!user.assignedChurchId && member.churchId === user.assignedChurchId;
}

export function canEditMember(user: SessionUser, member: Member) {
  return canViewMember(user, member);
}

export function canManageChurches(user: SessionUser) {
  return user.role === "Admin" && user.adminScope === "National Administrator";
}

export function canExport(user: SessionUser) {
  return user.role === "Admin";
}

export function canManageFeatureLocation(
  user: SessionUser,
  regionId: string,
  churchId: string,
  regions: { id: string }[],
  churches: Church[],
) {
  if (user.role !== "Admin") return false;
  const region = regions.find((item) => item.id === regionId);
  const church = churches.find((item) => item.id === churchId);
  if (!region || !church || church.regionId !== region.id) return false;
  if (user.adminScope === "National Administrator") return true;
  if (user.adminScope === "Regional Administrator") {
    return user.assignedRegionId === regionId;
  }
  return user.assignedChurchId === churchId;
}

export function canViewAdminRoute(
  user: SessionUser,
  route:
    | "members"
    | "reports"
    | "regions"
    | "transfers"
    | "events"
    | "newcomers"
    | "follow-ups"
    | "outreach",
) {
  if (user.role !== "Admin") return false;
  if (route === "regions") return user.adminScope !== "Local Church Administrator";
  return true;
}

export function getScopedData(
  user: SessionUser,
  data: { members: Member[]; churches: Church[]; transfers: Transfer[] },
) {
  if (user.role === "Member") {
    const member = data.members.find((record) => record.id === user.memberId);
    return {
      members: member ? [member] : [],
      churches: data.churches,
      transfers: data.transfers.filter((transfer) => transfer.memberId === user.memberId),
    };
  }
  if (user.adminScope === "National Administrator") return data;
  if (user.adminScope === "Regional Administrator") {
    return {
      members: data.members.filter((member) => member.regionId === user.assignedRegionId),
      churches: data.churches.filter((church) => church.regionId === user.assignedRegionId),
      transfers: data.transfers.filter((transfer) =>
        data.members.some(
          (member) =>
            member.id === transfer.memberId &&
            member.regionId === user.assignedRegionId,
        ),
      ),
    };
  }
  return {
    members: data.members.filter((member) => member.churchId === user.assignedChurchId),
    churches: data.churches.filter((church) => church.id === user.assignedChurchId),
    transfers: data.transfers.filter((transfer) =>
      data.members.some(
        (member) =>
          member.id === transfer.memberId &&
          member.churchId === user.assignedChurchId,
      ),
    ),
  };
}

export function getAdminScopeLabel(scope: AdminScope) {
  return scope;
}
