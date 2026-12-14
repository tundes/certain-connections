import type { Metadata } from "next";
import MembersTable from "./members-table";

export const metadata: Metadata = {
  title: "Members | Church Network",
  description: "Search, filter, and manage church network member records.",
};

export default function MembersPage() {
  return <MembersTable />;
}
