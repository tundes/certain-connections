import type { Metadata } from "next";
import FollowUpsDashboard from "./follow-ups-dashboard";

export const metadata: Metadata = {
  title: "Follow-ups | Church Network",
  description:
    "Schedule and track follow-ups for newcomers across the church network.",
};

export default function FollowUpsPage() {
  return <FollowUpsDashboard />;
}
