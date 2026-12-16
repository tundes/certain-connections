import type { Metadata } from "next";
import UserFormPage from "../user-form-page";

export const metadata: Metadata = {
  title: "Add user | Church Network",
  description: "Add a user and assign a role and access scope.",
};

export default function NewUserPage() {
  return <UserFormPage />;
}
