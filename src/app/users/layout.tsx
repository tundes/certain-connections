import { NationalAdminGuard } from "../components/national-admin-guard";

export default function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NationalAdminGuard>{children}</NationalAdminGuard>;
}
