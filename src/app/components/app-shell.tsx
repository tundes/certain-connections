"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { logoutAction, switchDemoRoleAction } from "@/app/actions/auth";
import type { AdminScope, Role, SessionUser } from "@/types";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [, startTransition] = useTransition();

  const primary: NavItem[] =
    user.role === "Member"
      ? [
          { href: "/dashboard", label: "Home", icon: "home" },
          { href: "/profile", label: "My Profile", icon: "profile" },
          { href: "/churches", label: "Churches", icon: "churches" },
          { href: "/settings", label: "Settings", icon: "settings" as IconName },
        ]
      : [
          { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
          { href: "/members", label: "Members", icon: "members" },
          { href: "/churches", label: "Churches", icon: "churches" },
          { href: "/settings", label: "Settings", icon: "settings" as IconName },
        ];
  const additional: NavItem[] =
    user.role === "Admin"
      ? [
          { href: "/reports", label: "Reports", icon: "reports" },
          { href: "/events", label: "Events", icon: "calendar" },
          { href: "/newcomers", label: "Newcomers", icon: "members" },
          { href: "/follow-ups", label: "Follow-ups", icon: "calendar" },
          { href: "/outreach", label: "Outreach", icon: "sparkles" },
          ...(user.adminScope !== "Local Church Administrator"
            ? [{ href: "/regions", label: "Regions", icon: "regions" as IconName }]
            : []),
          { href: "/transfers", label: "Transfers", icon: "transfer" },
        ]
      : [];

  function changeRole(role: Role) {
    startTransition(async () => {
      await switchDemoRoleAction(role, user.adminScope);
      router.refresh();
      router.push("/dashboard");
    });
  }

  function changeScope(scope: AdminScope) {
    startTransition(async () => {
      await switchDemoRoleAction("Admin", scope);
      router.refresh();
      router.push("/dashboard");
    });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="sidebar-label">Workspace</div>
        <nav>
          {[...primary.slice(0, 3), ...additional, primary[3]].filter(Boolean).map((item) => (
            <Link
              data-testid={`sidebar-${item.href.slice(1)}`}
              className={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "active" : ""}
              href={item.href}
              key={item.href}
            >
              <Icon className="size-[18px]" name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {user.authSource !== "supabase" && (
            <div className="role-card">
              <span>Demo Mode Only</span>
              <div className="role-switch" aria-label="Demo mode role switch">
                {(["Member", "Admin"] as Role[]).map((role) => (
                  <button
                    data-testid={role === "Member" ? "app-role-member" : "app-role-admin"}
                    className={user.role === role ? "active" : ""}
                    key={role}
                    onClick={() => changeRole(role)}
                    type="button"
                  >
                    {role}
                  </button>
                ))}
              </div>
              {user.role === "Admin" && (
                <label className="admin-scope-select">
                  <span>Administrator role</span>
                  <select
                    data-testid="app-admin-role-select"
                    onChange={(event) => changeScope(event.target.value as AdminScope)}
                    value={user.adminScope}
                  >
                    <option>National Administrator</option>
                    <option>Regional Administrator</option>
                    <option>Local Church Administrator</option>
                  </select>
                </label>
              )}
            </div>
          )}
          <form action={logoutAction}>
            <button data-testid="desktop-sign-out" className="logout" type="submit">
              <Icon className="size-[19px]" name="logout" /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="app-area">
        <header className="mobile-topbar">
          <Logo compact />
          <div>
            {user.authSource !== "supabase" && (
              <div className="role-switch" aria-label="Demo mode role switch">
                {(["Member", "Admin"] as Role[]).map((role) => (
                  <button
                    data-testid={role === "Member" ? "app-role-mobile-member" : "app-role-mobile-admin"}
                    className={user.role === role ? "active" : ""}
                    key={role}
                    onClick={() => changeRole(role)}
                    type="button"
                  >
                    {role}
                  </button>
                ))}
              </div>
            )}
            <Link className="mini-avatar" href="/settings" aria-label="Open settings">
              {user.role === "Member" ? "ME" : "AD"}
            </Link>
          </div>
        </header>
        <main className="app-content">{children}</main>
        {user.role === "Admin" && moreOpen && (
          <div className="more-menu">
            <div className="more-menu-heading">
              <strong>More</strong>
              <button data-testid="more-close" onClick={() => setMoreOpen(false)} type="button" aria-label="Close more menu">×</button>
            </div>
            {user.authSource !== "supabase" && (
              <label className="admin-scope-select">
                <span>Administrator role</span>
                <select
                  data-testid="more-admin-role-select"
                  onChange={(event) => changeScope(event.target.value as AdminScope)}
                  value={user.adminScope}
                >
                  <option>National Administrator</option>
                  <option>Regional Administrator</option>
                  <option>Local Church Administrator</option>
                </select>
              </label>
            )}
            <div className="more-links">
              {additional.map((item) => (
                <Link
                  data-testid={`more-${item.href.slice(1).replace("/", "-")}`}
                  href={item.href}
                  key={item.href}
                  onClick={() => setMoreOpen(false)}
                >
                  <span><Icon className="size-[18px]" name={item.icon} /></span>
                  <div><strong>{item.label}</strong></div>
                  <Icon className="size-[17px]" name="arrow" />
                </Link>
              ))}
            </div>
            <form action={logoutAction}>
              <button data-testid="mobile-sign-out" className="mobile-logout" type="submit">
                <Icon className="size-[18px]" name="logout" /> Sign out
              </button>
            </form>
          </div>
        )}
        <nav className={`bottom-nav ${user.role === "Member" ? "member-nav" : ""}`}>
          {primary.map((item) => (
            <Link
              data-testid={`nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}
              className={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "active" : ""}
              href={item.href}
              key={item.href}
            >
              <Icon className="size-5" name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
          {user.role === "Admin" && (
            <button
              data-testid="nav-more"
              className={moreOpen ? "active" : ""}
              onClick={() => setMoreOpen((open) => !open)}
              type="button"
            >
              <Icon className="size-5" name="members" />
              <span>More</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
}
