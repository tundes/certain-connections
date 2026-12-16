import { NextResponse } from "next/server";
import { dataStore } from "@/lib/data-store";
import { canExport, getScopedData } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export async function GET(request: Request) {
  const user = await getSession();
  if (!user || !canExport(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const regionId = url.searchParams.get("regionId");
  const churchId = url.searchParams.get("churchId");
  const scoped = getScopedData(user, {
    members: dataStore.listMembers(),
    churches: dataStore.listChurches(),
    transfers: dataStore.listTransfers(),
  });
  const filtered = scoped.members.filter(
    (member) =>
      (!regionId || member.regionId === regionId) &&
      (!churchId || member.churchId === churchId),
  );
  const header = [
    "Membership ID",
    "First Name",
    "Last Name",
    "Region",
    "Church",
    "Status",
    "Joined",
  ];
  const rows = filtered.map((member) => [
    member.id,
    member.firstName,
    member.lastName,
    member.region,
    member.church,
    member.status,
    member.joined,
  ]);
  const csv = [header, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","),
    )
    .join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="deeper-life-members-report.csv"',
    },
  });
}
