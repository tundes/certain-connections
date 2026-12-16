import type { Metadata } from "next";
import ReportsDashboard from "./reports-dashboard";

export const metadata: Metadata = {
  title: "Reports | Church Network",
  description:
    "Review membership totals and demographic reports across the network.",
};

export default function ReportsPage() {
  return <ReportsDashboard />;
}
