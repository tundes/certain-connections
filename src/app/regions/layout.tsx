import { NationalAdminGuard } from "../components/national-admin-guard";

export default function RegionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NationalAdminGuard>{children}</NationalAdminGuard>;
}
