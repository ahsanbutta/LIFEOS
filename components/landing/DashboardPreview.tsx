import Image from "next/image";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckSquare,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Orbit,
  Sparkles,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import ProgressRing from "@/components/dashboard/ProgressRing";
import { getDemoData, type DemoData, type DemoSidebarItem } from "@/lib/site/demo-data";
import { siteConfig } from "@/lib/site/site.config";
import { lifeosPalette } from "@/lib/site/theme.config";

const SIDEBAR_ICONS: Record<DemoSidebarItem["icon"], LucideIcon> = {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  FileText,
  Target,
  Briefcase,
  CalendarDays,
  BarChart3,
  Sparkles,
};

/**
 * Dashboard preview for the landing page.
 * Illustrative product mock (not the logged-in user's data), driven by the
 * demo data in lib/site/demo-data.ts. The URL bar shows the real site host.
 */
export default function DashboardPreview({ data }: { data?: DemoData }) {
  const demo = data ?? getDemoData();
  const appUrl = `${siteConfig.baseUrl.replace(/^https?:\/\//, "")}/dashboard`;

  // Real screenshot slot: when a screenshot is configured in demo-data, show
  // it instead of the coded mockup.
  if (demo.screenshot) {
    return (
      <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_24px_60px_-24px_rgba(63,66,102,0.35)] dark:border-slate-700 dark:bg-slate-900">
        <Image
          src={demo.screenshot.src}
          alt={demo.screenshot.alt}
          width={1200}
          height={800}
          className="h-auto w-full"
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white text-left shadow-[0_24px_60px_-24px_rgba(63,66,102,0.35)] dark:border-slate-700 dark:bg-slate-900">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-black/[0.05] bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" aria-hidden="true" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" aria-hidden="true" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" aria-hidden="true" />
        <span className="ml-3 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-slate-500 shadow-sm sm:flex dark:bg-slate-900 dark:text-slate-400">
          <Orbit className="h-3 w-3 text-lifeos" aria-hidden="true" /> {appUrl}
        </span>
      </div>

      <div className="flex">
        {/* Mini sidebar — mirrors the real product modules */}
        <div className="hidden w-44 shrink-0 flex-col gap-1 border-r border-black/[0.04] p-3 sm:flex dark:border-slate-800">
          <div className="mb-2 flex items-center gap-2 px-2 py-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-lifeos to-violet-600 text-white">
              <Orbit className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold text-lifeos-ink dark:text-white">{siteConfig.name}</span>
          </div>
          {demo.sidebar.map((item) => {
            const Icon = SIDEBAR_ICONS[item.icon];
            return (
              <span
                key={item.label}
                className={
                  item.active
                    ? "flex items-center gap-2 rounded-full bg-lifeos/10 px-3 py-2 text-xs font-medium text-lifeos-deep dark:text-indigo-200"
                    : "flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400"
                }
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </span>
            );
          })}
        </div>

        {/* Mini content */}
        <div className="min-w-0 flex-1 bg-lifeos-mist p-4 sm:p-5 dark:bg-slate-950">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold text-lifeos-ink sm:text-lg dark:text-white">
                {demo.greeting} ☀
              </p>
              <p className="text-[11px] text-slate-500 sm:text-xs">{demo.greetingNote}</p>
            </div>
            <span className="hidden rounded-full bg-lifeos px-3 py-1.5 text-xs font-semibold text-white sm:block">
              + New
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* Focus */}
            <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <p className="mb-3 text-xs font-semibold text-lifeos-ink dark:text-white">
                Today&apos;s Focus
              </p>
              <ul className="space-y-2.5">
                {demo.focus.map((f) => (
                  <li key={f.time} className="flex items-start gap-2">
                    <span
                      className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: f.dot }}
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tabular-nums text-slate-400">{f.time}</p>
                      <p
                        className={
                          f.done
                            ? "truncate text-xs font-medium text-slate-400 line-through"
                            : "truncate text-xs font-medium text-lifeos-ink dark:text-white"
                        }
                      >
                        {f.title}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Habits */}
            <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-lifeos-ink dark:text-white">
                <HeartPulse className="h-3.5 w-3.5 text-lifeos" aria-hidden="true" /> Habit Tracker
              </p>
              <div className="grid grid-cols-4 gap-2">
                {demo.rings.map((r) => (
                  <div key={r.label} className="flex flex-col items-center gap-1">
                    <ProgressRing size={52} stroke={6} progress={r.pct} color={r.color} label={`${r.label} ${r.value}`}>
                      <span className="text-[9px] font-bold text-lifeos-ink dark:text-white">{r.value}</span>
                    </ProgressRing>
                    <span className="text-[10px] font-medium text-slate-500">{r.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-lifeos-mist p-2.5 text-[11px] leading-snug text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <span className="font-semibold text-lifeos-deep dark:text-indigo-200">AI tip:</span>{" "}
                {demo.aiTip}
              </div>
            </div>

            {/* Finance + goals */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
                <ProgressRing size={64} stroke={7} progress={demo.finance.pct} color={lifeosPalette.DEFAULT} label={`${demo.finance.pct}% of budget spent`}>
                  <span className="text-xs font-bold text-lifeos-ink dark:text-white">{demo.finance.pct}%</span>
                </ProgressRing>
                <div>
                  <p className="text-xs font-semibold text-lifeos-ink dark:text-white">Finances</p>
                  <p className="text-[11px] text-slate-500">{demo.finance.status}</p>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-600">{demo.finance.note}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
                <p className="mb-2 text-xs font-semibold text-lifeos-ink dark:text-white">
                  {demo.goal.title}
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-lifeos-mist dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-lifeos to-violet-600"
                    style={{ width: `${demo.goal.pct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  {demo.goal.pct}% · {demo.goal.dueLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
