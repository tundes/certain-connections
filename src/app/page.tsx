"use client";

import Link from "next/link";
import { Icon, type IconName } from "./components/icons";
import { useChurchNetwork } from "./members/member-store";

export default function Home() {
  const { members, regions, localChurches } = useChurchNetwork();
  const statistics: {
    id: string;
    label: string;
    value: string;
    note: string;
    icon: IconName;
    accent: string;
  }[] = [
    {
      id: "members",
      label: "Total members",
      value: members.length.toLocaleString(),
      note: "Sample records",
      icon: "members",
      accent: "bg-[#eaf2ec] text-[#3a705b]",
    },
    {
      id: "regions",
      label: "Regions",
      value: regions.length.toLocaleString(),
      note: "Across the network",
      icon: "regions",
      accent: "bg-[#f5efe2] text-[#9b7540]",
    },
    {
      id: "churches",
      label: "Local churches",
      value: localChurches.length.toLocaleString(),
      note: "Across all regions",
      icon: "churches",
      accent: "bg-[#edf0f7] text-[#6475a1]",
    },
  ];
  const regionalData = regions.slice(0, 4).map((region) => ({
    name: region.name,
    churches: localChurches.filter((church) => church.regionId === region.id)
      .length,
    members: members.filter((member) => member.region === region.name).length,
  }));
  const memberTotal = Math.max(members.length, 1);

  return (
    <main
      className="mx-auto max-w-[1480px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10 lg:pt-10 2xl:px-12"
      id="overview"
    >
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#708077]">
            Church network / Overview
          </p>
          <h1 className="text-[28px] font-semibold tracking-[-0.04em] text-[#1c3025] sm:text-[32px]">
            Dashboard
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#748078]">
            A clear overview of your members, regions, and local churches.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e3e8e1] bg-white px-3.5 py-2 text-xs font-medium text-[#68756d] shadow-[0_1px_2px_rgba(27,48,37,0.03)]">
          <span className="size-1.5 rounded-full bg-[#d4a759]" />
          Sample dashboard data
        </div>
      </header>

      <section aria-label="Network statistics">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#34463c]">
            Network at a glance
          </h2>
          <span className="text-xs text-[#8a948d]">Illustrative figures</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map((statistic) => (
            <article
              className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6"
              id={statistic.id}
              key={statistic.id}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#718078]">
                    {statistic.label}
                  </p>
                  <p className="mt-4 text-[34px] font-semibold leading-none tracking-[-0.045em] text-[#1d3328]">
                    {statistic.value}
                  </p>
                </div>
                <span
                  className={`flex size-11 items-center justify-center rounded-[14px] ${statistic.accent}`}
                >
                  <Icon className="size-[21px]" name={statistic.icon} />
                </span>
              </div>
              <div className="mt-5 flex items-center gap-1.5 text-xs">
                {statistic.note.startsWith("+") && (
                  <Icon className="size-3.5 text-[#4c866a]" name="trend" />
                )}
                <span
                  className={
                    statistic.note.startsWith("+")
                      ? "font-medium text-[#4c866a]"
                      : "text-[#879189]"
                  }
                >
                  {statistic.note}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="regional-overview-title"
        className="mt-9 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]"
      >
        <div className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,37,0.025)] sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2
                className="text-base font-semibold tracking-[-0.02em] text-[#25392e]"
                id="regional-overview-title"
              >
                Members by region
              </h2>
              <p className="mt-1.5 text-xs text-[#879189]">
                Sample members and churches by region
              </p>
            </div>
            <span className="rounded-lg bg-[#f3f5f1] px-2.5 py-1.5 text-[11px] font-medium text-[#748078]">
              Sample
            </span>
          </div>
          <div className="space-y-5">
            {regionalData.map((region) => (
              <div key={region.name}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#43534a]">
                    {region.name}
                  </span>
                  <span className="text-xs text-[#879189]">
                    {region.members.toLocaleString()} members
                    <span className="mx-1.5 text-[#c5ccc6]">/</span>
                    {region.churches} churches
                  </span>
                </div>
                <div
                  aria-label={`${region.name}: ${region.members} sample members`}
                  className="h-2 overflow-hidden rounded-full bg-[#edf0ec]"
                  role="img"
                >
                  <div
                    className="h-full rounded-full bg-[#4b8066]"
                    style={{ width: `${(region.members / memberTotal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[#edf0ec] pt-4 text-xs">
            <span className="font-medium text-[#66746b]">
            {regionalData.length} of {regions.length} regions shown
            </span>
            <span className="text-[#879189]">Illustrative data</span>
          </div>
        </div>

        <aside className="relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-2xl bg-[#1d4939] p-6 text-white sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-14 size-52 rounded-full border border-white/[0.08]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-4 size-32 rounded-full border border-white/[0.08]"
          />
          <div className="relative">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#e2eadc]">
              <Icon className="size-5" name="sparkles" />
            </span>
            <h2 className="mt-6 max-w-xs text-[22px] font-semibold leading-7 tracking-[-0.03em]">
              One connected community.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">
              Bring membership information and local churches together in one
              thoughtful view of your network.
            </p>
          </div>
          <Link
            className="relative mt-8 inline-flex w-fit items-center gap-2 text-sm font-medium text-[#e3eadc] transition-colors hover:text-white"
            href="/churches"
          >
            Explore your network
            <Icon className="size-4" name="arrow" />
          </Link>
        </aside>
      </section>

      <footer className="mt-9 border-t border-[#e6eae4] pt-5 text-xs text-[#929b94]">
        Church Network Administration
        <span className="mx-2 text-[#c2c9c3]">/</span>
        All figures on this dashboard are illustrative.
      </footer>
    </main>
  );
}
