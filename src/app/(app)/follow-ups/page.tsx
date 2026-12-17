import {
  createFollowUpAction,
  updateAdminFeatureStatusAction,
} from "@/app/actions/admin-features";
import { AdminFeaturePage } from "@/features/admin/admin-feature-page";
import { getAdminFeatureContext, getStatusOptions } from "@/lib/admin-features";
import { dataStore } from "@/lib/data-store";

export default async function FollowUpsPage() {
  const { regions, churches, canSeeRecord } = await getAdminFeatureContext();
  const rows = dataStore.listFollowUps().filter(canSeeRecord).map((followUp) => ({
    id: followUp.id,
    title: followUp.subject,
    date: `Due ${followUp.dueDate}`,
    location: churches.find((church) => church.id === followUp.churchId)?.name ?? "",
    detail: `${followUp.type} · ${followUp.contactName}${followUp.notes ? ` · ${followUp.notes}` : ""}`,
    status: followUp.status,
    statusKind: "follow-ups" as const,
    statusOptions: [...getStatusOptions("follow-ups")],
  }));
  return (
    <AdminFeaturePage
      title="Follow-ups"
      description="Schedule and track contact with newcomers and members in your scope."
      fields={[
        { name: "subject", label: "Follow-up", required: true },
        { name: "contactName", label: "Contact name", required: true },
        { name: "dueDate", label: "Due date", type: "date", required: true },
        { name: "type", label: "Contact method", type: "select", required: true, options: ["Call", "Visit", "Message", "Conversation"].map((item) => ({ value: item, label: item })) },
        { name: "notes", label: "Notes", type: "textarea" },
        { name: "regionId", label: "Region", type: "select", required: true, options: regions.map((region) => ({ value: region.id, label: region.name })) },
        { name: "churchId", label: "Church", type: "select", required: true, options: churches.map((church) => ({ value: church.id, label: church.name })) },
      ]}
      rows={rows}
      createAction={createFollowUpAction}
      statusAction={updateAdminFeatureStatusAction}
    />
  );
}
