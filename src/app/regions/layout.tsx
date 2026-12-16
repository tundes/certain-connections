import { RoleAccessGuard } from "../components/national-admin-guard";

export default function RegionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleAccessGuard
      allowedRoles={[
        "National Administrator",
        "Regional Overseer",
        "Regional Administrator",
      ]}
    >
      {children}
    </RoleAccessGuard>
  );
}
