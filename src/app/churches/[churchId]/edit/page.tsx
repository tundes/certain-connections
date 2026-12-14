import type { Metadata } from "next";
import ChurchFormPage from "../../church-form-page";

export const metadata: Metadata = {
  title: "Edit local church | Church Network",
  description: "Edit a local church record.",
};

export default async function EditChurchPage({
  params,
}: {
  params: Promise<{ churchId: string }>;
}) {
  const { churchId } = await params;
  return <ChurchFormPage churchId={churchId} />;
}
