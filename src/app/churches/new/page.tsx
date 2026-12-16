import type { Metadata } from "next";
import { NationalAdminGuard } from "../../components/national-admin-guard";
import ChurchFormPage from "../church-form-page";

export const metadata: Metadata = {
  title: "Add local church | Church Network",
  description: "Add a local church and assign it to a region.",
};

export default function NewChurchPage() {
  return (
    <NationalAdminGuard>
      <ChurchFormPage />
    </NationalAdminGuard>
  );
}
