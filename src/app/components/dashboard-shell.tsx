"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";
import { useChurchNetwork } from "../members/member-store";

const navigationItems: {
  label: string;
  href: string;
  icon: IconName;
}[] = [
  { label: "Dashboard", href: "/", icon: "dashboard" },
  { label: "Members", href: "/members", icon: "members" },
  { label: "Newcomers", href: "/newcomers", icon: "members" },
  { label: "Follow-ups", href: "/follow-ups", icon: "calendar" },
  { label: "Evangelism outreach", href: "/outreach", icon: "sparkles" },
  { label: "Events & registration", href: "/events", icon: "calendar" },
  { label: "Reports", href: "/reports", icon: "trend" },
  { label: "Regions", href: "/regions", icon: "regions" },
  { label: "Local churches", href: "/churches", icon: "churches" },
  { label: "Users & roles", href: "/users", icon: "members" },
];

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const { currentUser } = useChurchNetwork();
  const visibleNavigationItems = navigationItems.filter((item) => {
    if (
      ["/regions", "/churches", "/users"].includes(item.href) &&
      currentUser.role !== "National Administrator"
    ) {
      return false;
    }
    return true;
  });

  return (
    <nav aria-label="Main navigation">
      <ul className={mobile ? "flex min-w-max gap-1" : "space-y-1.5"}>
        {visibleNavigationItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.label}>
              <Link
                aria-current={isActive ? "page" : undefined}
                className={
                  mobile
                    ? `flex items-center gap-1.5 rounded-full px-1.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#e9f1e8] text-[#255940]"
                          : "text-[#65736c] hover:bg-[#f1f3f0] hover:text-[#20382d]"
                      }`
                    : `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                      }`
                }
                href={item.href}
              >
                <Icon
                  className={mobile ? "hidden" : "size-[18px]"}
                  name={item.icon}
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { users, currentUser, setCurrentUserId } = useChurchNetwork();
  const rolePreviewUsers = users
    .filter((user) => user.active)
    .reduce<typeof users>((representatives, user) => {
      const roleIndex = representatives.findIndex(
        (representative) => representative.role === user.role,
      );
      if (roleIndex === -1) {
        return [...representatives, user];
      }
      if (user.id !== currentUser.id) {
        return representatives;
      }
      return representatives.map((representative, index) =>
        index === roleIndex ? user : representative,
      );
    }, []);
  const initials = currentUser.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f6f7f4] text-[#1d2b24]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[258px] flex-col bg-[#183d32] px-5 py-6 text-white lg:flex">
        <Link
          aria-label="Church Network dashboard"
          className="mb-10 flex items-center gap-3 px-1"
          href="/"
        >
          <span className="flex size-11 items-center justify-center rounded-[15px] bg-[#d8e6d7] text-[#244b39]">
            <Icon className="size-6" name="churches" />
          </span>
          <span>
            <span className="block text-[15px] font-semibold tracking-[0.01em]">
              Church Network
            </span>
            <span className="mt-0.5 block text-xs text-white/55">
              Membership administration
            </span>
          </span>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
          Workspace
        </p>
        <NavigationLinks />

        <div className="mt-auto">
          <label className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-white/45">
            Sample role preview
            <select
              aria-label="Preview sample user role"
              className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-white/[0.08] px-2.5 text-xs font-normal normal-case tracking-normal text-white"
              onChange={(event) => setCurrentUserId(event.target.value)}
              value={currentUser.id}
            >
              {rolePreviewUsers.map((user) => (
                <option className="text-[#304137]" key={user.id} value={user.id}>
                  {user.name} · {user.role}
                </option>
              ))}
            </select>
          </label>
          <p className="mb-4 text-[10px] text-white/45">
            Preview only; this is not authentication.
          </p>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-[#d8e6d7]/10 text-[#d8e6d7]">
              <Icon className="size-5" name="sparkles" />
            </span>
            <p className="text-sm font-medium text-white">
              One connected community
            </p>
            <p className="mt-1.5 text-xs leading-5 text-white/55">
              A shared view of the people and churches in your network.
            </p>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-white/10 px-1 pt-5">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#d8e6d7] text-xs font-semibold text-[#244b39]">
              {initials}
            </span>
            <span>
              <span className="block text-sm font-medium">{currentUser.name}</span>
              <span className="mt-0.5 block text-xs text-white/50">
                {currentUser.role}
              </span>
            </span>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[258px]">
        <div className="sticky top-0 z-20 border-b border-[#e8ebe6] bg-[#fbfcfa]/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link className="flex items-center gap-2.5" href="/">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#e5eee4] text-[#28543e]">
                <Icon className="size-5" name="churches" />
              </span>
              <span className="text-sm font-semibold text-[#1d3328]">
                Church Network
              </span>
            </Link>
            <span className="flex size-8 items-center justify-center rounded-full bg-[#e5eee4] text-[11px] font-semibold text-[#28543e]">
              {initials}
            </span>
          </div>
          <div className="px-4 pb-3">
            <label className="block">
              <span className="sr-only">Preview sample user role</span>
              <select
                aria-label="Preview sample user role"
                className="h-9 w-full rounded-lg border border-[#e1e7e1] bg-white px-2.5 text-xs text-[#304137]"
                onChange={(event) => setCurrentUserId(event.target.value)}
                value={currentUser.id}
              >
                {rolePreviewUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.role}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-1 text-[10px] text-[#929b94]">
              Sample role preview only; not authentication.
            </p>
          </div>
          <div className="overflow-x-auto px-3 pb-3">
            <NavigationLinks mobile />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
