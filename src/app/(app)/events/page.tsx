import {
  createEventAction,
  updateAdminFeatureStatusAction,
} from "@/app/actions/admin-features";
import { AdminFeaturePage } from "@/features/admin/admin-feature-page";
import { getAdminFeatureContext, getStatusOptions } from "@/lib/admin-features";
import { dataStore } from "@/lib/data-store";

export default async function EventsPage() {
  const { regions, churches, canSeeRecord } = await getAdminFeatureContext();
  const allRegions = dataStore.listRegions();
  const allChurches = dataStore.listChurches();
  const locationOptions = regions.map((region) => ({ value: region.id, label: region.name }));
  const rows = dataStore.listEvents().filter(canSeeRecord).map((event) => ({
    id: event.id,
    title: event.title,
    date: event.date,
    location: `${allChurches.find((church) => church.id === event.churchId)?.name ?? event.venue} · ${allRegions.find((region) => region.id === event.regionId)?.name ?? ""}`,
    detail: `${event.category} · ${event.description}`,
    status: event.status,
    statusKind: "events" as const,
    statusOptions: [...getStatusOptions("events")],
  }));
  return (
    <AdminFeaturePage
      title="Events"
      description="Plan and track church events across your assigned locations."
      fields={[
        { name: "title", label: "Event name", required: true },
        { name: "date", label: "Event date", type: "date", required: true },
        { name: "venue", label: "Venue", required: true },
        { name: "category", label: "Category", required: true },
        { name: "description", label: "Description", type: "textarea" },
        { name: "regionId", label: "Region", type: "select", required: true, options: locationOptions },
        { name: "churchId", label: "Church", type: "select", required: true, options: churches.map((church) => ({ value: church.id, label: church.name })) },
      ]}
      rows={rows}
      createAction={createEventAction}
      statusAction={updateAdminFeatureStatusAction}
    />
  );
}
