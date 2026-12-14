import type { Metadata } from "next";
import RegionFormPage from "../region-form-page";

export const metadata: Metadata = {
  title: "Add region | Church Network",
  description: "Add a region and associate its regional overseer.",
};

export default function NewRegionPage() {
  return <RegionFormPage />;
}
