import type { Metadata } from "next";
import ChurchesDirectory from "./churches-directory";

export const metadata: Metadata = {
  title: "Local churches | Church Network",
  description: "Search and manage local churches across all regions.",
};

export default function ChurchesPage() {
  return <ChurchesDirectory />;
}
