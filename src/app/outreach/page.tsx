import type { Metadata } from "next";
import OutreachDashboard from "./outreach-dashboard";

export const metadata: Metadata = {
  title: "Evangelism Outreach | Church Network",
  description:
    "Plan outreach activities and connect individual converts with follow-up.",
};

export default function OutreachPage() {
  return <OutreachDashboard />;
}
