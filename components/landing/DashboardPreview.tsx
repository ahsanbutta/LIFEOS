import {
  CalendarDays,
  CheckSquare,
  FileText,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  Orbit,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import ProgressRing from "@/components/dashboard/ProgressRing";

/**
 * Static-but-realistic dashboard preview for the landing page.
 * Illustrative product mock (not the logged-in user's data).
 */
export default function DashboardPreview() {
  const focus = [
    { time: "09:00", title: "Morning planning & review", note: "Plan the day in 3 focused blocks", done: true, dot: "#7c3aed" },
    { time: "11:00", title: "Deep work: product spec", note: "Draft the new onboarding flow", done: false, dot: "#f59e0b" },
    { time: "13:00", title: "Lunch + 20-min walk", note: "Step away from the screen", done: false, dot: "#14b8a6" },
    { time: "15:00", title: "Review monthly budget", note: "Check spending vs. plan", done: false, dot: "#3b82f6" },
  ];
  const rings = [
    { label: "Workout", value: "3/4", pct: 75, color: "#7c3aed" },
    { label: "Read", value: "4/4", pct: 100, color: "#14b8a6" },
    { label: "Hydrate", value: "2/3", pct: 67, color: "#3b82f6" },
    { label: "Sleep", value: "3/3", pct: 100, color: "#f59e0b" },
  ];

  return (
    <div className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white text-left shadow-[0_24px_60px_-24px_rgba(63,66,102,0.35)] dark:border-slate-700 dark:bg-slate-900">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-black/[0.05] bg-[#F7F7FB] px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs text-slate-500 shadow-sm sm:flex dark:bg-slate-900 dark:text-slate-400">
          <Orbit className="h-3 w-3 text-[#555E9C]" /> app.lifeos.io/dashboard
        </span>
      </div>

      <div className="flex">
        {/* Mini sidebar */}
        <div className="hidden w-44 shrink-0 flex-col gap-1 border-r border-black/[0.04] p-3 sm:flex dark:border-slate-800">
          <div className="mb-2 flex items-center gap-2 px-2 py-1">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-white">
              <Orbit className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold text-[#0D0D18] dark:text-white">LifeOS</span>
          </div>
          {[
            { icon: LayoutDashboard, label: "Overview", active: true },
            { icon: ListChecks, label: "Planner", active: false },
            { icon: CheckSquare, label: "Tasks", active: false },
            { icon: CalendarDays, label: "Calendar", active: false },
            { icon: Target, label: "Goals", active: false },
            { icon: Wallet, label: "Finance", active: false },
            { icon: FileText, label: "Documents", active: false },
            { icon: Sparkles, label: "AI Assistant", active: false },
          ].map((item) => (
            <span
              key={item.label}
              className={
                item.active
                  ? "flex items-center gap-2 rounded-full bg-[#555E9C]/10 px-3 py-2 text-xs font-medium text-[#3F4266] dark:text-indigo-200"
                  : "flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400"
              }
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </span>
          ))}
        </div>

        {/* Mini content */}
        <div className="min-w-0 flex-1 bg-[#EEEEF4] p-4 sm:p-5 dark:bg-slate-950">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold text-[#0D0D18] sm:text-lg dark:text-white">
                Good morning ☀
              </p>
              <p className="text-[11px] text-slate-500 sm:text-xs">
                A calmer, more intentional day starts here.
              </p>
            </div>
            <span className="hidden rounded-full bg-[#555E9C] px-3 py-1.5 text-xs font-semibold text-white sm:block">
              + New
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* Focus */}
            <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
              <p className="mb-3 text-xs font-semibold text-[#0D0D18] dark:text-white">
                Today&apos;s Focus
              </p>
              <ul className="space-y-2.5">
                {focus.map((f) => (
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
                            : "truncate text-xs font-medium text-[#0D0D18] dark:text-white"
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
              <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[#0D0D18] dark:text-white">
                <HeartPulse className="h-3.5 w-3.5 text-[#555E9C]" /> Habit Tracker
              </p>
              <div className="grid grid-cols-4 gap-2">
                {rings.map((r) => (
                  <div key={r.label} className="flex flex-col items-center gap-1">
                    <ProgressRing size={52} stroke={6} progress={r.pct} color={r.color} label={`${r.label} ${r.value}`}>
                      <span className="text-[9px] font-bold text-[#0D0D18] dark:text-white">{r.value}</span>
                    </ProgressRing>
                    <span className="text-[10px] font-medium text-slate-500">{r.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-[#EEEEF4] p-2.5 text-[11px] leading-snug text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <span className="font-semibold text-[#3F4266] dark:text-indigo-200">AI tip:</span>{" "}
                break your work into 3 focused blocks today.
              </div>
            </div>

            {/* Finance + goals */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
                <ProgressRing size={64} stroke={7} progress={62} color="#555E9C" label="62% of budget spent">
                  <span className="text-xs font-bold text-[#0D0D18] dark:text-white">62%</span>
                </ProgressRing>
                <div>
                  <p className="text-xs font-semibold text-[#0D0D18] dark:text-white">Finances</p>
                  <p className="text-[11px] text-slate-500">On track this month</p>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-600">Income ahead of plan</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900">
                <p className="mb-2 text-xs font-semibold text-[#0D0D18] dark:text-white">
                  Launch personal website
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-[#EEEEF4] dark:bg-slate-800">
                  <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-[#555E9C] to-[#7c3aed]" />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">60% · Due Jun 30</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
