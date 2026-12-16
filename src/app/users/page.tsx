import type { Metadata } from "next";
import UsersDirectory from "./users-directory";

export const metadata: Metadata = {
  title: "Users & roles | Church Network",
  description: "Manage sample user accounts and role assignments.",
};

export default function UsersPage() {
  return <UsersDirectory />;
}
