import type { Metadata } from "next";
import NewcomersDashboard from "./newcomers-dashboard";

export const metadata: Metadata = {
  title: "Newcomers | Church Network",
  description:
    "Welcome visitors and manage newcomer attendance and membership progression.",
};

export default function NewcomersPage() {
  return <NewcomersDashboard />;
}
