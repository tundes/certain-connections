import type { Metadata } from "next";
import RegionsDirectory from "./regions-directory";

export const metadata: Metadata = {
  title: "Regions | Church Network",
  description: "View and manage regions and their local churches.",
};

export default function RegionsPage() {
  return <RegionsDirectory />;
}
