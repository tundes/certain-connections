import { createOutreachAction } from "@/app/actions/admin-features";
import { AdminFeaturePage } from "@/features/admin/admin-feature-page";
import { getAdminFeatureContext } from "@/lib/admin-features";
import { dataStore } from "@/lib/data-store";

export default async function OutreachPage() {
  const { regions, churches, canSeeRecord } = await getAdminFeatureContext();
  const rows = dataStore.listOutreach().filter(canSeeRecord).map((activity) => ({
    id: activity.id,
    title: activity.name,
    date: activity.date,
    location: `${activity.location} · ${churches.find((church) => church.id === activity.churchId)?.name ?? ""}`,
    detail: `${activity.peopleReached} people reached · ${activity.newConverts} new converts · ${activity.agreedFollowUps} follow-ups agreed`,
  }));
  return (
    <AdminFeaturePage
      title="Outreach"
      description="Record local outreach activity and track its reach."
      fields={[
        { name: "name", label: "Activity name", required: true },
        { name: "date", label: "Activity date", type: "date", required: true },
        { name: "location", label: "Location", required: true },
        { name: "peopleReached", label: "People reached", type: "number", required: true },
        { name: "newConverts", label: "New converts", type: "number", required: true },
        { name: "agreedFollowUps", label: "Follow-ups agreed", type: "number", required: true },
        { name: "regionId", label: "Region", type: "select", required: true, options: regions.map((region) => ({ value: region.id, label: region.name })) },
        { name: "churchId", label: "Church", type: "select", required: true, options: churches.map((church) => ({ value: church.id, label: church.name })) },
      ]}
      rows={rows}
      createAction={createOutreachAction}
    />
  );
}
