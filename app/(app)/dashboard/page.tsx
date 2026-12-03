import { redirect } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Clock,
  Dumbbell,
  FileText,
  ListChecks,
  Moon,
  Droplets,
  Plus,
  Sparkles,
  Target,
  Wallet,
  HeartPulse,
  Brain,
  Zap,
  Leaf,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkExpiries } from "@/lib/notifications";
import {
  cn,
  daysUntil,
  endOfDay,
  firstName,
  formatDateShort,
  formatMonthDay,
  formatTime,
  formatUSD,
  getMonthKey,
  greetingForHour,
  isTaskDone,
  monthLabel,
  startOfDay,
  startOfWeek,
  timeAgo,
} from "@/lib/format";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import ProgressRing from "@/components/dashboard/ProgressRing";
import TaskToggle from "@/components/dashboard/TaskToggle";
import FocusTimer from "@/components/dashboard/FocusTimer";

const DOT_COLORS = ["#7c3aed", "#14b8a6", "#3b82f6", "#f59e0b", "#ec4899"];
const CATEGORY_DOT = ["#555E9C", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e"];

/** Icon for a habit ring, matched from the task category name. */
function habitIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes("learn") || c.includes("read") || c.includes("study")) return BookOpen;
  if (c.includes("workout") || c.includes("fitness") || c.includes("gym") || c.includes("exercise"))
    return Dumbbell;
  if (c.includes("hydrat") || c.includes("water") || c.includes("drink")) return Droplets;
  if (c.includes("sleep") || c.includes("rest")) return Moon;
  return ListChecks;
}

type Recommendation = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  reason: string;
  href: string;
  tone: string;
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const userId = session.userId;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const monthKey = getMonthKey(now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const weekStart = startOfWeek(now);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  const in30Days = new Date(now);
  in30Days.setDate(now.getDate() + 30);
  const in14Days = new Date(now);
  in14Days.setDate(now.getDate() + 14);

  const [
    tasksToday,
    eventsToday,
    activeGoals,
    budgets,
    monthTxns,
    expiringDocs,
    recentDocs,
    activities,
    tasksDueWeek,
    tasksDoneWeek,
  ] = await Promise.all([
    prisma.task.findMany({
      where: { userId, dueDate: { gte: todayStart, lte: todayEnd } },
      orderBy: { dueDate: "asc" },
    }),
    prisma.calendarEvent.findMany({
      where: { userId, start: { gte: todayStart, lte: todayEnd } },
      orderBy: { start: "asc" },
    }),
    prisma.goal.findMany({
      where: { userId, status: "active" },
      orderBy: { targetDate: "asc" },
      take: 4,
    }),
    prisma.budget.findMany({ where: { userId, month: monthKey } }),
    prisma.transaction.findMany({
      where: { userId, date: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.document.findMany({
      where: { userId, expiryDate: { gte: now, lte: in30Days } },
      orderBy: { expiryDate: "asc" },
    }),
    prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.task.findMany({
      where: { userId, dueDate: { gte: weekStart, lte: weekEnd } },
    }),
    prisma.task.findMany({
      where: {
        userId,
        status: { in: ["done", "completed"] },
        updatedAt: { gte: weekStart, lte: weekEnd },
      },
      select: { id: true, updatedAt: true },
    }),
    // Generate in-app reminders (documents expiring soon, tasks due today,
    // goals near deadline). Idempotent (24h dedupe) and best-effort — a
    // failure here must never break the dashboard, so errors are swallowed.
    // Appended last and not destructured above.
    checkExpiries(userId).catch(() => []),
  ]);

  /* ------------------------------ Derived data ------------------------------ */

  const first = firstName(session.name);
  const greeting = greetingForHour(now.getHours());
  const dateLabel = formatDateShort(now);

  // Today's Focus timeline: today's tasks + today's events, sorted by time.
  type FocusItem = {
    id: string;
    kind: "task" | "event";
    time: Date;
    title: string;
    note: string;
    done?: boolean;
    taskId?: string;
    dot: string;
  };
  const focusItems: FocusItem[] = [
    ...tasksToday.map((t): FocusItem => ({
      id: `task-${t.id}`,
      kind: "task",
      time: t.dueDate ?? todayStart,
      title: t.title,
      note: t.description ?? (t.category ? `${t.category} · ${t.priority} priority` : `${t.priority} priority`),
      done: isTaskDone(t.status),
      taskId: t.id,
      dot: t.priority === "high" ? "#f97316" : t.priority === "low" ? "#3b82f6" : "#7c3aed",
    })),
    ...eventsToday.map((e): FocusItem => ({
      id: `event-${e.id}`,
      kind: "event",
      time: e.start,
      title: e.title,
      note: e.description ?? e.type,
      dot: "#14b8a6",
    })),
  ].sort((a, b) => a.time.getTime() - b.time.getTime());
  const openTasksToday = tasksToday.filter((t) => !isTaskDone(t.status)).length;

  // Finances: current-month income / expenses + budgets.
  const income = monthTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const spent = monthTxns.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const budgetTotal = budgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const budgetPct = budgetTotal > 0 ? Math.min(100, Math.round((spent / budgetTotal) * 100)) : null;
  const byCategory = new Map<string, number>();
  for (const t of monthTxns.filter((t) => t.type === "expense")) {
    byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount);
  }
  const topCategories = [...byCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Habit Tracker: this week's tasks grouped by category (honest labels —
  // there is no habit model in the schema, so rings show real task data).
  const habitGroups = new Map<string, { total: number; done: number }>();
  for (const t of tasksDueWeek) {
    const cat = (t.category ?? "General").trim() || "General";
    const g = habitGroups.get(cat) ?? { total: 0, done: 0 };
    g.total += 1;
    if (isTaskDone(t.status)) g.done += 1;
    habitGroups.set(cat, g);
  }
  const habits = [...habitGroups.entries()]
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 4)
    .map(([category, g], i) => ({
      category,
      done: g.done,
      total: g.total,
      pct: g.total > 0 ? Math.round((g.done / g.total) * 100) : 0,
      color: DOT_COLORS[i % DOT_COLORS.length],
    }));

  // This Week: tasks completed per day (Mon–Sun), count-based — never fake hours.
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const completedPerDay = weekDays.map((_, i) => {
    const dayStart = new Date(weekStart);
    dayStart.setDate(weekStart.getDate() + i);
    const dayEnd = endOfDay(dayStart);
    return tasksDoneWeek.filter((t) => t.updatedAt >= dayStart && t.updatedAt <= dayEnd).length;
  });
  const completedThisWeek = tasksDoneWeek.length;
  const maxDay = Math.max(1, ...completedPerDay);
  const todayIdx = (now.getDay() + 6) % 7;

  // Wellness score: computed from real signals only. Energy & Sleep are not
  // tracked, so they render as "—" rather than invented numbers.
  const weekDone = tasksDueWeek.filter((t) => isTaskDone(t.status)).length;
  const activityScore =
    tasksDueWeek.length > 0 ? Math.round((weekDone / tasksDueWeek.length) * 100) : null;
  const mindfulnessScore =
    activeGoals.length > 0
      ? Math.round(activeGoals.reduce((s, g) => s + g.progress, 0) / activeGoals.length)
      : null;
  const wellnessParts = [activityScore, mindfulnessScore].filter(
    (v): v is number => v !== null,
  );
  const wellnessScore =
    wellnessParts.length > 0
      ? Math.round(wellnessParts.reduce((s, v) => s + v, 0) / wellnessParts.length)
      : null;

  // AI recommendations: simple rules over the real data (max 3).
  const recommendations: Recommendation[] = [];
  if (budgetPct !== null && budgetPct >= 80 && topCategories.length > 0) {
    recommendations.push({
      icon: Wallet,
      title: `Review ${topCategories[0][0]} spending`,
      reason: `You've used ${budgetPct}% of your ${monthLabel(monthKey)} budget — ${topCategories[0][0]} is your biggest cost at ${formatUSD(topCategories[0][1])}.`,
      href: "/finance",
      tone: "text-amber-600 bg-amber-50 dark:bg-amber-950 dark:text-amber-300",
    });
  }
  if (openTasksToday > 0) {
    recommendations.push({
      icon: Clock,
      title: "Break your work into focused blocks",
      reason: `You have ${openTasksToday} task${openTasksToday === 1 ? "" : "s"} due today — try 3 focused blocks with short breaks between them.`,
      href: "/tasks",
      tone: "text-[#555E9C] bg-[#555E9C]/10 dark:bg-indigo-950 dark:text-indigo-300",
    });
  }
  const urgentGoal = activeGoals.find(
    (g) => g.targetDate && g.targetDate <= in14Days && g.progress < 100,
  );
  if (urgentGoal?.targetDate) {
    const days = Math.max(0, daysUntil(urgentGoal.targetDate));
    recommendations.push({
      icon: Target,
      title: `Push "${urgentGoal.title}" forward`,
      reason: `Due ${formatMonthDay(urgentGoal.targetDate)} (${days} day${days === 1 ? "" : "s"} left) at ${urgentGoal.progress}% — a small step each day closes the gap.`,
      href: "/goals",
      tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300",
    });
  }
  const subscriptionTxns = monthTxns.filter(
    (t) => t.type === "expense" && t.category.toLowerCase().includes("subscri"),
  );
  if (subscriptionTxns.length > 0 && recommendations.length < 3) {
    const subTotal = subscriptionTxns.reduce((s, t) => s + t.amount, 0);
    recommendations.push({
      icon: Sparkles,
      title: "Review unused subscriptions",
      reason: `${subscriptionTxns.length} subscription charge${subscriptionTxns.length === 1 ? "" : "s"} totalling ${formatUSD(subTotal)} this month — cancel any you no longer use.`,
      href: "/finance",
      tone: "text-sky-600 bg-sky-50 dark:bg-sky-950 dark:text-sky-300",
    });
  }
  if (expiringDocs.length > 0 && recommendations.length < 3) {
    const doc = expiringDocs[0];
    const days = Math.max(0, daysUntil(doc.expiryDate!));
    recommendations.push({
      icon: FileText,
      title: `Renew "${doc.name}" soon`,
      reason: `It expires ${doc.expiryDate ? formatMonthDay(doc.expiryDate) : ""} — ${days} day${days === 1 ? "" : "s"} left.`,
      href: "/documents",
      tone: "text-rose-600 bg-rose-50 dark:bg-rose-950 dark:text-rose-300",
    });
  }
  const topRecommendations = recommendations.slice(0, 3);

  const sectionTitle = "text-base font-semibold text-[#0D0D18] dark:text-white";
  const sectionSub = "text-xs text-slate-500 dark:text-slate-400";

  return (
    <div className="space-y-6">
      {/* ------------------------- Greeting banner ------------------------- */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{dateLabel}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0D0D18] sm:text-4xl dark:text-white">
            {greeting}
            {first ? `, ${first}` : ""} ☀
          </h1>
          <p className="mt-1.5 text-[15px] text-slate-500 dark:text-slate-400">
            A calmer, more intentional day starts here.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-[20px] bg-gradient-to-br from-[#555E9C] to-[#7c3aed] px-5 py-4 text-white shadow-sm">
          <Sparkles className="h-5 w-5 shrink-0 text-[#c7d2fe]" />
          <p className="max-w-[260px] text-sm font-medium leading-snug">
            Progress over perfection. You&apos;re building a life you love.
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <Button href="/tasks" size="sm" variant="outline">
          <Plus className="h-4 w-4" /> New Task
        </Button>
        <Button href="/finance" size="sm" variant="outline">
          <Wallet className="h-4 w-4" /> Add Expense
        </Button>
        <Button href="/goals" size="sm" variant="outline">
          <Target className="h-4 w-4" /> New Goal
        </Button>
        <Button href="/calendar" size="sm" variant="outline">
          <CalendarDays className="h-4 w-4" /> New Event
        </Button>
      </div>

      {/* --------------------------- 3-column grid --------------------------- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Column 1: Today's Focus + This Week */}
        <div className="space-y-6">
          <Card>
            <div className="mb-1 flex items-center justify-between">
              <h2 className={sectionTitle}>Today&apos;s Focus</h2>
              <Badge variant="violet">
                {openTasksToday} open · {eventsToday.length} event{eventsToday.length === 1 ? "" : "s"}
              </Badge>
            </div>
            <p className={cn(sectionSub, "mb-5")}>{dateLabel}</p>
            {focusItems.length === 0 ? (
              <EmptyState
                icon={<CheckSquare className="h-6 w-6" />}
                title="Nothing scheduled for today"
                description="No tasks due and no events today. Enjoy the clear day — or plan the next one."
                action={
                  <Button href="/tasks" size="sm">
                    <Plus className="h-4 w-4" /> Add a task
                  </Button>
                }
              />
            ) : (
              <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-slate-200 dark:before:bg-slate-700">
                {focusItems.map((item, i) => (
                  <li key={item.id} className="relative flex items-start gap-3 pl-0">
                    <span
                      className="relative z-10 mt-1.5 h-[22px] w-[22px] shrink-0 rounded-full border-4 border-white shadow-sm dark:border-slate-900"
                      style={{ backgroundColor: item.dot }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold tabular-nums text-slate-400">
                        {formatTime(item.time)}
                      </p>
                      <p
                        className={cn(
                          "truncate text-sm font-semibold text-[#0D0D18] dark:text-white",
                          item.done && "text-slate-400 line-through dark:text-slate-500",
                        )}
                      >
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.note}
                      </p>
                    </div>
                    {item.kind === "task" && item.taskId ? (
                      <TaskToggle taskId={item.taskId} done={item.done ?? false} title={item.title} />
                    ) : (
                      <Badge variant="info">{item.kind === "event" ? "Event" : ""}</Badge>
                    )}
                    {i === 0 ? <FocusTimer /> : null}
                  </li>
                ))}
              </ol>
            )}
          </Card>

          {/* This Week — tasks completed per day (count-based, never fake hours) */}
          <Card>
            <div className="mb-1 flex items-center justify-between">
              <h2 className={sectionTitle}>This Week</h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {completedThisWeek} task{completedThisWeek === 1 ? "" : "s"} completed
              </span>
            </div>
            <p className={cn(sectionSub, "mb-5")}>Tasks completed per day</p>
            <div className="flex h-36 items-end gap-2.5 sm:gap-3">
              {completedPerDay.map((count, i) => (
                <div key={weekDays[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {count}
                  </span>
                  <div
                    className={cn(
                      "w-full max-w-[34px] rounded-t-lg transition-all",
                      i === todayIdx ? "bg-[#555E9C]" : "bg-[#9BA4E2]/60",
                    )}
                    style={{ height: `${Math.max(count > 0 ? 12 : 4, (count / maxDay) * 100)}%` }}
                    role="img"
                    aria-label={`${weekDays[i]}: ${count} tasks completed`}
                  />
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      i === todayIdx
                        ? "text-[#3F4266] dark:text-indigo-200"
                        : "text-slate-400",
                    )}
                  >
                    {weekDays[i]}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Column 2: Habit Tracker + Upcoming Goals + AI Recommendations */}
        <div className="space-y-6">
          <Card>
            <h2 className={sectionTitle}>Habit Tracker</h2>
            <p className={cn(sectionSub, "mb-5 mt-0.5")}>
              This week&apos;s tasks by category — rings show completed vs. planned.
            </p>
            {habits.length === 0 ? (
              <EmptyState
                icon={<HeartPulse className="h-6 w-6" />}
                title="No tasks this week yet"
                description="Rings appear here once you have tasks with categories this week."
                action={
                  <Button href="/tasks" size="sm">
                    <Plus className="h-4 w-4" /> Add a task
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {habits.map((h) => {
                  const Icon = habitIcon(h.category);
                  return (
                    <div key={h.category} className="flex flex-col items-center gap-2 text-center">
                      <ProgressRing
                        size={84}
                        stroke={8}
                        progress={h.pct}
                        color={h.color}
                        label={`${h.category}: ${h.done} of ${h.total} tasks done this week`}
                      >
                        <Icon className="h-5 w-5" style={{ color: h.color }} />
                      </ProgressRing>
                      <div>
                        <p className="truncate text-xs font-semibold text-[#0D0D18] dark:text-white">
                          {h.category}
                        </p>
                        <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          {h.done}/{h.total}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={sectionTitle}>Upcoming Goals</h2>
              <Link
                href="/goals"
                className="text-xs font-semibold text-[#555E9C] hover:text-[#3F4266] dark:text-indigo-300"
              >
                View all
              </Link>
            </div>
            {activeGoals.length === 0 ? (
              <EmptyState
                icon={<Target className="h-6 w-6" />}
                title="No active goals yet"
                description="Set your first goal and track it here with a progress bar and due date."
                action={
                  <Button href="/goals" size="sm">
                    <Plus className="h-4 w-4" /> New Goal
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-4">
                {activeGoals.map((g) => (
                  <li key={g.id}>
                    <Link href="/goals" className="group block">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#555E9C]/10 text-[#555E9C] dark:bg-indigo-950 dark:text-indigo-300">
                          <Target className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#0D0D18] group-hover:text-[#555E9C] dark:text-white">
                            {g.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {g.targetDate
                              ? `Due ${formatMonthDay(g.targetDate)}`
                              : "No due date"}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-[#0D0D18] dark:text-white">
                          {g.progress}%
                        </span>
                      </div>
                      <div className="ml-12 mt-2 h-2 overflow-hidden rounded-full bg-[#EEEEF4] dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#555E9C] to-[#7c3aed]"
                          style={{ width: `${Math.max(0, Math.min(100, g.progress))}%` }}
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <div className="mb-1 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#555E9C] dark:text-indigo-300" />
              <h2 className={sectionTitle}>AI Recommendations</h2>
            </div>
            <p className={cn(sectionSub, "mb-4")}>Simple rules over your real data.</p>
            {topRecommendations.length === 0 ? (
              <EmptyState
                icon={<Sparkles className="h-6 w-6" />}
                title="All clear — nothing needs attention"
                description="Add tasks, expenses, goals or documents and LifeOS will surface timely suggestions here."
              />
            ) : (
              <ul className="space-y-2">
                {topRecommendations.map((r) => {
                  const Icon = r.icon;
                  return (
                    <li key={r.title}>
                      <Link
                        href={r.href}
                        className="group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-[#F7F7FB] dark:hover:bg-slate-800"
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            r.tone,
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-[#0D0D18] dark:text-white">
                            {r.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {r.reason}
                          </span>
                        </span>
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 dark:text-slate-600" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        {/* Column 3: Finances + Recent Documents + Wellness + Recent Activity */}
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={sectionTitle}>Finances</h2>
              <Link
                href="/finance"
                className="text-xs font-semibold text-[#555E9C] hover:text-[#3F4266] dark:text-indigo-300"
              >
                View all
              </Link>
            </div>
            {monthTxns.length === 0 && budgetTotal === 0 ? (
              <EmptyState
                icon={<Wallet className="h-6 w-6" />}
                title="No finances tracked yet"
                description="Add income, expenses and a monthly budget to see your spending ring here."
                action={
                  <Button href="/finance" size="sm">
                    <Plus className="h-4 w-4" /> Add expense
                  </Button>
                }
              />
            ) : (
              <>
                <div className="flex items-center gap-4">
                  {budgetPct !== null ? (
                    <ProgressRing
                      size={104}
                      stroke={10}
                      progress={budgetPct}
                      color="#555E9C"
                      label={`${budgetPct}% of monthly budget spent`}
                    >
                      <span className="text-lg font-bold tabular-nums text-[#0D0D18] dark:text-white">
                        {budgetPct}%
                      </span>
                    </ProgressRing>
                  ) : (
                    <ProgressRing size={104} stroke={10} progress={0} color="#555E9C" label="No budget set">
                      <span className="text-xs font-semibold text-slate-400">No budget</span>
                    </ProgressRing>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0D0D18] dark:text-white">
                      {budgetTotal > 0
                        ? `${formatUSD(spent)} of ${formatUSD(budgetTotal)} budget`
                        : `${formatUSD(spent)} spent`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {monthLabel(monthKey)} · Income {formatUSD(income)}
                    </p>
                    {budgetTotal === 0 ? (
                      <Link
                        href="/finance"
                        className="mt-1.5 inline-block text-xs font-semibold text-[#555E9C] hover:text-[#3F4266] dark:text-indigo-300"
                      >
                        Set a budget →
                      </Link>
                    ) : null}
                  </div>
                </div>
                {topCategories.length > 0 ? (
                  <ul className="mt-5 space-y-2.5">
                    {topCategories.map(([category, amount], i) => (
                      <li key={category} className="flex items-center gap-2.5 text-sm">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: CATEGORY_DOT[i % CATEGORY_DOT.length] }}
                        />
                        <span className="flex-1 truncate text-slate-600 dark:text-slate-300">
                          {category}
                        </span>
                        <span className="font-semibold tabular-nums text-[#0D0D18] dark:text-white">
                          {formatUSD(amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                    No expenses recorded this month yet.
                  </p>
                )}
              </>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={sectionTitle}>Recent Documents</h2>
              <Link
                href="/documents"
                className="text-xs font-semibold text-[#555E9C] hover:text-[#3F4266] dark:text-indigo-300"
              >
                View all
              </Link>
            </div>
            {recentDocs.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title="No documents yet"
                description="Upload IDs, certificates and contracts — expiry reminders will show up here."
                action={
                  <Button href="/documents" size="sm">
                    <Plus className="h-4 w-4" /> Add document
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-1">
                {recentDocs.map((d) => {
                  const expiring = d.expiryDate && d.expiryDate <= in30Days;
                  return (
                    <li key={d.id}>
                      <Link
                        href="/documents"
                        className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-[#F7F7FB] dark:hover:bg-slate-800"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-300">
                          <FileText className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-[#0D0D18] dark:text-white">
                            {d.name}
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">
                            Added {timeAgo(d.createdAt)}
                            {d.category ? ` · ${d.category}` : ""}
                          </span>
                        </span>
                        {expiring ? (
                          <Badge variant="warning">
                            Expires {d.expiryDate ? formatMonthDay(d.expiryDate) : ""}
                          </Badge>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {expiringDocs.length > 0 ? (
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                {expiringDocs.length} document{expiringDocs.length === 1 ? "" : "s"} expiring
                within 30 days — check Documents.
              </p>
            ) : null}
          </Card>

          {/* Wellness score — real signals only; untracked sub-scores show "—" */}
          <Card>
            <div id="wellness" className="scroll-mt-24">
              <div className="mb-1 flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-[#555E9C] dark:text-indigo-300" />
                <h2 className={sectionTitle}>Wellness</h2>
              </div>
              <p className={cn(sectionSub, "mb-4")}>
                Computed from your tasks and goals. Sleep and energy aren&apos;t tracked yet.
              </p>
              <div className="flex items-center gap-4">
                <ProgressRing
                  size={92}
                  stroke={9}
                  progress={wellnessScore ?? 0}
                  color="#14b8a6"
                  label={
                    wellnessScore !== null
                      ? `Wellness score ${wellnessScore} out of 100`
                      : "Wellness score unavailable — not enough data yet"
                  }
                >
                  <span className="text-xl font-bold tabular-nums text-[#0D0D18] dark:text-white">
                    {wellnessScore !== null ? wellnessScore : "—"}
                  </span>
                </ProgressRing>
                <div className="text-sm">
                  <p className="font-semibold text-[#0D0D18] dark:text-white">
                    {wellnessScore !== null ? "Your wellness score" : "Not enough data yet"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {wellnessScore !== null
                      ? "Based on tasks completed and goal progress this week."
                      : "Complete a few tasks or set a goal and your score will appear here."}
                  </p>
                </div>
              </div>
              <ul className="mt-5 space-y-3">
                {[
                  {
                    icon: Zap,
                    label: "Activity",
                    hint: "tasks completed this week",
                    value: activityScore,
                  },
                  {
                    icon: Brain,
                    label: "Mindfulness",
                    hint: "average goal progress",
                    value: mindfulnessScore,
                  },
                  { icon: Leaf, label: "Energy", hint: "not tracked yet", value: null },
                  { icon: Moon, label: "Sleep", hint: "not tracked yet", value: null },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.label} className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEEEF4] text-[#555E9C] dark:bg-slate-800 dark:text-indigo-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-medium text-[#0D0D18] dark:text-white">
                          {s.label}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {s.hint}
                        </span>
                      </span>
                      {s.value !== null ? (
                        <span className="text-sm font-bold tabular-nums text-[#0D0D18] dark:text-white">
                          {s.value}%
                        </span>
                      ) : (
                        <span className="text-sm font-medium text-slate-400">—</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className={sectionTitle}>Recent Activity</h2>
            </div>
            {activities.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-6 w-6" />}
                title="No activity yet"
                description="Your latest actions across LifeOS will appear here."
              />
            ) : (
              <ul className="space-y-3">
                {activities.map((a) => (
                  <li key={a.id} className="flex items-start gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#9BA4E2]" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#0D0D18] dark:text-white">{a.action}</p>
                      {a.detail ? (
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {a.detail}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
