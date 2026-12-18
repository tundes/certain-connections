"use server";

import { revalidatePath } from "next/cache";
import { dataStore } from "@/lib/data-store";
import { canEditMember, canViewMember } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  approveSupabaseMember,
  SupabaseMemberApprovalError,
} from "@/lib/supabase/members";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/site-url";
import {
  memberUpdateSchema,
  registrationSchema,
  supabaseRegistrationSchema,
} from "@/lib/validation";
import type { Member, TransferStatus } from "@/types";

export async function registerMemberAction(formData: FormData) {
  const user = await getSession();
  if (user?.authSource === "supabase") {
    return { message: "Sign out before creating a new member registration." };
  }

  const formValues = {
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    dateOfBirth: String(formData.get("dateOfBirth") ?? "") || undefined,
    city: String(formData.get("city") ?? ""),
    postcode: String(formData.get("postcode") ?? ""),
    country: String(formData.get("country") ?? ""),
    regionId: String(formData.get("regionId") ?? ""),
    churchId: String(formData.get("churchId") ?? ""),
    consent: formData.get("consent") === "on",
  };
  const supabaseConfig = getSupabaseConfig();
  const parsed = registrationSchema.safeParse(formValues);

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Please correct the highlighted fields.",
    };
  }
  let signupPassword: string | undefined;
  if (supabaseConfig && !user) {
    const accountDetails = supabaseRegistrationSchema.safeParse({
      ...formValues,
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    });
    if (!accountDetails.success) {
      return {
        errors: accountDetails.error.flatten().fieldErrors,
        message: "Please correct the highlighted fields.",
      };
    }
    signupPassword = accountDetails.data.password;
  }

  const region = dataStore.listRegions().find((item) => item.id === parsed.data.regionId);
  const church = dataStore.listChurches().find((item) => item.id === parsed.data.churchId);
  if (!region || !church || church.regionId !== region.id) {
    return { message: "The selected region and church do not match." };
  }

  if (supabaseConfig && !user) {
    if (signupPassword === undefined) {
      throw new Error("The member registration password was not validated.");
    }
    const supabase = await createClient();
    const { data: signupData, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: signupPassword,
      options: {
        emailRedirectTo: `${getSiteUrl()}/auth/callback?next=%2Fpending-approval`,
        data: {
          first_name: parsed.data.firstName,
          last_name: parsed.data.lastName,
          phone: parsed.data.phone,
          date_of_birth: parsed.data.dateOfBirth ?? "",
          city: parsed.data.city,
          postcode: parsed.data.postcode,
          country: parsed.data.country,
          region_id: parsed.data.regionId,
          church_id: parsed.data.churchId,
          registration_consent: true,
        },
      },
    });
    if (error) {
      console.error("Supabase member registration failed:", error.name);
      return { message: "Registration could not be completed. Check your details or try signing in." };
    }
    if (!signupData.user || signupData.user.identities?.length === 0) {
      return {
        message: "Registration could not be completed. If you already have an account, sign in; otherwise check your details and try again.",
      };
    }
    revalidatePath("/", "layout");
    return {
      submitted: {
        firstName: parsed.data.firstName,
        email: parsed.data.email,
      },
    };
  }

  const id = `DLUK-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const member: Member = {
    id,
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    dateOfBirth: parsed.data.dateOfBirth,
    city: parsed.data.city,
    postcode: parsed.data.postcode,
    country: parsed.data.country,
    region: region.name,
    church: church.name,
    regionId: region.id,
    churchId: church.id,
    status: "Pending",
    joined: new Date().toISOString().slice(0, 10),
    transferHistory: [],
  };
  dataStore.addMember(member);
  revalidatePath("/", "layout");
  return { member };
}

export async function updateMemberAction(memberId: string, formData: FormData) {
  const user = await getSession();
  const existing = dataStore.getMember(memberId);
  if (!user || !existing || !canEditMember(user, existing)) {
    return { message: "Access restricted." };
  }

  const parsed = memberUpdateSchema.safeParse({
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    city: String(formData.get("city") ?? ""),
    postcode: String(formData.get("postcode") ?? ""),
    country: String(formData.get("country") ?? ""),
    status: user.role === "Admin" ? String(formData.get("status") ?? "") : undefined,
    churchId: user.role === "Admin" ? String(formData.get("churchId") ?? "") : undefined,
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Invalid member details." };
  }

  const patch: Partial<Member> = {
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    city: parsed.data.city,
    postcode: parsed.data.postcode,
    country: parsed.data.country,
  };
  if (user.role === "Admin" && parsed.data.status) patch.status = parsed.data.status;
  if (user.role === "Admin" && parsed.data.churchId) {
    const church = dataStore.listChurches().find((item) => item.id === parsed.data.churchId);
    if (church && canViewMember(user, { ...existing, churchId: church.id })) {
      const region = dataStore.listRegions().find((item) => item.id === church.regionId);
      if (region) {
        patch.churchId = church.id;
        patch.church = church.name;
        patch.regionId = church.regionId;
        patch.region = region.name;
      }
    }
  }

  dataStore.updateMember(memberId, patch);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function requestTransferAction(memberId: string, formData: FormData) {
  const user = await getSession();
  const member = dataStore.getMember(memberId);
  if (!user || !member || !canViewMember(user, member)) {
    return { message: "Access restricted." };
  }

  const toChurchId = String(formData.get("toChurchId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  const destination = dataStore.listChurches().find((church) => church.id === toChurchId);
  if (!destination || destination.id === member.churchId) {
    return { message: "Select a different valid church." };
  }

  dataStore.addTransfer({
    id: `TR-${String(Date.now()).slice(-6)}`,
    memberId: member.id,
    fromChurch: member.church,
    toChurch: destination.name,
    fromChurchId: member.churchId,
    toChurchId: destination.id,
    reason,
    status: "Pending",
    requestedAt: new Date().toISOString().slice(0, 10),
  });
  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateTransferAction(transferId: string, status: TransferStatus) {
  const user = await getSession();
  if (!user || user.role !== "Admin") return { message: "Access restricted." };
  const transfer = dataStore.listTransfers().find((item) => item.id === transferId);
  if (!transfer) return { message: "Transfer not found." };
  const member = dataStore.getMember(transfer.memberId);
  if (!member || !canViewMember(user, member)) return { message: "Access restricted." };

  dataStore.updateTransfer(transferId, status);
  if (status === "Completed") {
    const destination =
      dataStore.getChurch(transfer.toChurchId ?? "") ??
      dataStore.listChurches().find((church) => church.name === transfer.toChurch);
    if (destination) {
      const region = dataStore.listRegions().find((item) => item.id === destination.regionId);
      dataStore.updateMember(member.id, {
        churchId: destination.id,
        church: destination.name,
        regionId: destination.regionId,
        region: region?.name ?? member.region,
        transferHistory: [
          ...member.transferHistory,
          {
            fromChurch: transfer.fromChurch,
            toChurch: transfer.toChurch,
            date: new Date().toISOString().slice(0, 10),
          },
        ],
      });
    }
  }
  revalidatePath("/", "layout");
  return { success: true };
}

type ApprovalState = { success?: boolean; message?: string };

export async function approveMemberAction(
  memberId: string,
  previousState: ApprovalState,
  formData: FormData,
): Promise<ApprovalState> {
  void previousState;
  void formData;
  const user = await getSession();
  if (user?.authSource === "supabase") {
    if (user.role !== "Admin") return { message: "Access restricted." };
    try {
      const approved = await approveSupabaseMember(memberId);
      if (!approved) {
        return { message: "This pending registration was not found in your approval scope." };
      }
      revalidatePath("/", "layout");
      return { success: true };
    } catch (error) {
      if (!(error instanceof SupabaseMemberApprovalError)) throw error;
      return { message: "Unable to approve this member. Please try again." };
    }
  }

  const member = dataStore.getMember(memberId);
  if (!user || user.role !== "Admin" || !member || !canViewMember(user, member)) {
    return { message: "Access restricted." };
  }
  dataStore.updateMember(memberId, { status: "Active" });
  revalidatePath("/", "layout");
  return { success: true };
}
