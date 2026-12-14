import type { Metadata } from "next";
import RegionDetails from "../region-details";

export const metadata: Metadata = {
  title: "Region details | Church Network",
  description: "View region details and its local churches.",
};

export default async function RegionDetailsPage({
  params,
}: {
  params: Promise<{ regionId: string }>;
}) {
  const { regionId } = await params;
  return <RegionDetails regionId={regionId} />;
}
