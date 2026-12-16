import type { Metadata } from "next";
import EventsDashboard from "./events-dashboard";

export const metadata: Metadata = {
  title: "Events & registration | Church Network",
  description:
    "Manage church events, attendee registrations, attendance and visitor reporting.",
};

export default function EventsPage() {
  return <EventsDashboard />;
}
