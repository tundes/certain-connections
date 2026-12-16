import type { Metadata } from "next";
import UserFormPage from "../../user-form-page";

export const metadata: Metadata = {
  title: "Edit user | Church Network",
  description: "Edit a user role and access scope.",
};

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  return <UserFormPage userId={userId} />;
}
