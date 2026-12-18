import "server-only";

import { z } from "zod";
import { dataStore } from "@/lib/data-store";
import { createClient } from "@/lib/supabase/server";
import type { Member } from "@/types";

const memberRowSchema = z.object({
  id: z.string(),
  user_id: z.string().uuid(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  phone: z.string(),
  date_of_birth: z.string().nullable(),
  city: z.string(),
  postcode: z.string(),
  country: z.enum(["England", "Scotland", "Wales", "Northern Ireland"]),
  region_id: z.string(),
  church_id: z.string(),
  status: z.enum(["active", "pending", "inactive"]),
  joined: z.string(),
});

export type SupabaseMember = Member & { userId: string };

export class SupabaseMemberApprovalError extends Error {}

const memberStatusLabels: Record<
  z.infer<typeof memberRowSchema>["status"],
  Member["status"]
> = {
  active: "Active",
  pending: "Pending",
  inactive: "Inactive",
};

function mapMemberRow(row: z.infer<typeof memberRowSchema>): SupabaseMember {
  const church = dataStore.getChurch(row.church_id);
  const region = dataStore.listRegions().find((item) => item.id === row.region_id);
  if (!church || !region || church.regionId !== region.id) {
    throw new Error("Supabase member references an unknown church or region.");
  }

  const status = memberStatusLabels[row.status];

  return {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    dateOfBirth: row.date_of_birth ?? undefined,
    city: row.city,
    postcode: row.postcode,
    country: row.country,
    region: region.name,
    church: church.name,
    regionId: row.region_id,
    churchId: row.church_id,
    status,
    joined: row.joined,
    transferHistory: [],
  };
}

function parseMemberRows(data: unknown) {
  const parsed = z.array(memberRowSchema).safeParse(data);
  if (!parsed.success) {
    throw new Error("Supabase returned member data in an unexpected format.");
  }
  return parsed.data.map(mapMemberRow);
}

export async function listSupabaseMembers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .select(
      "id, user_id, first_name, last_name, email, phone, date_of_birth, city, postcode, country, region_id, church_id, status, joined",
    )
    .order("joined", { ascending: false });

  if (error) {
    console.error("Could not load Supabase members:", error.code);
    throw new Error("Unable to load member records.");
  }
  return parseMemberRows(data);
}

export async function getSupabaseMemberById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .select(
      "id, user_id, first_name, last_name, email, phone, date_of_birth, city, postcode, country, region_id, church_id, status, joined",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Could not load Supabase member:", error.code);
    throw new Error("Unable to load this member record.");
  }
  if (!data) return null;
  const rows = parseMemberRows([data]);
  return rows[0] ?? null;
}

export async function getSupabaseMemberByUserId(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .select(
      "id, user_id, first_name, last_name, email, phone, date_of_birth, city, postcode, country, region_id, church_id, status, joined",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not load the signed-in member:", error.code);
    throw new Error("Unable to load your member record.");
  }
  if (!data) return null;
  const rows = parseMemberRows([data]);
  return rows[0] ?? null;
}

export async function approveSupabaseMember(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .update({ status: "active" })
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not approve Supabase member:", error.code);
    throw new SupabaseMemberApprovalError("Unable to approve this member registration.");
  }
  return Boolean(data);
}
