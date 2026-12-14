import type { Metadata } from "next";
import MemberFormPage from "../member-form-page";

export const metadata: Metadata = {
  title: "Add member | Church Network",
  description: "Add a member to the church network directory.",
};

export default function NewMemberPage() {
  return <MemberFormPage />;
}
