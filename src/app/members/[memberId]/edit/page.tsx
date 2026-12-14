import type { Metadata } from "next";
import MemberFormPage from "../../member-form-page";

export const metadata: Metadata = {
  title: "Edit member | Church Network",
  description: "Edit a church network member record.",
};

export default async function EditMemberPage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  const { memberId } = await params;
  return <MemberFormPage memberId={memberId} />;
}
