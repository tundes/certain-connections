import {
  createNewcomerAction,
  updateAdminFeatureStatusAction,
} from "@/app/actions/admin-features";
import { AdminFeaturePage } from "@/features/admin/admin-feature-page";
import { getAdminFeatureContext, getStatusOptions } from "@/lib/admin-features";
import { dataStore } from "@/lib/data-store";

export default async function NewcomersPage() {
  const { regions, churches, canSeeRecord } = await getAdminFeatureContext();
  const rows = dataStore.listNewcomers().filter(canSeeRecord).map((person) => ({
    id: person.id,
    title: `${person.firstName} ${person.lastName}`,
    date: `First visit ${person.firstVisitDate}`,
    location: churches.find((church) => church.id === person.churchId)?.name ?? "",
    detail: `${person.referralSource}${person.phone ? ` · ${person.phone}` : ""}${person.email ? ` · ${person.email}` : ""}`,
    status: person.stage,
    statusKind: "newcomers" as const,
    statusOptions: [...getStatusOptions("newcomers")],
  }));
  return (
    <AdminFeaturePage
      title="Newcomers"
      description="Welcome first-time visitors and follow their membership journey."
      fields={[
        { name: "firstName", label: "First name", required: true },
        { name: "lastName", label: "Last name", required: true },
        { name: "email", label: "Email", type: "email" },
        { name: "phone", label: "Phone", type: "tel" },
        { name: "firstVisitDate", label: "First visit", type: "date", required: true },
        { name: "referralSource", label: "How they found us", required: true },
        { name: "followUpConsent", label: "Consent to follow-up contact", type: "checkbox", required: true },
        { name: "stage", label: "Stage", type: "select", required: true, options: getStatusOptions("newcomers").map((status) => ({ value: status, label: status })) },
        { name: "regionId", label: "Region", type: "select", required: true, options: regions.map((region) => ({ value: region.id, label: region.name })) },
        { name: "churchId", label: "Church", type: "select", required: true, options: churches.map((church) => ({ value: church.id, label: church.name })) },
      ]}
      rows={rows}
      createAction={createNewcomerAction}
      statusAction={updateAdminFeatureStatusAction}
    />
  );
}
