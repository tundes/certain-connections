import type { Metadata } from "next";
import RegionFormPage from "../../region-form-page";

export const metadata: Metadata = {
  title: "Edit region | Church Network",
  description: "Edit a church network region.",
};

export default async function EditRegionPage({
  params,
}: {
  params: Promise<{ regionId: string }>;
}) {
  const { regionId } = await params;
  return <RegionFormPage regionId={regionId} />;
}
