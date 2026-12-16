import { NationalAdminGuard } from "../components/national-admin-guard";

export default function ChurchesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NationalAdminGuard>{children}</NationalAdminGuard>;
}
