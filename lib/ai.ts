// LifeOS AI assistant engine.
//
// Two layers:
//  1. Rule-based engine — answers from the user's REAL data via Prisma.
//     Every number is grounded in the database; empty data is reported
//     honestly, never invented.
//  2. OpenAI layer — plain fetch to the chat completions API (no SDK),
//     only used when OPENAI_API_KEY is set. The system prompt carries the
//     user's data summary and instructs the model to answer only from it.
//
// Schema (prisma/schema.prisma — workstream A):
//  Task          { id, userId, title, description?, status: 'TODO'|'IN_PROGRESS'|'DONE',
//                  priority: 'LOW'|'MEDIUM'|'HIGH', dueDate?, createdAt, updatedAt }
//  Transaction   { id, userId, type: 'income'|'expense', amount, category, note?, date, createdAt }
//  Goal          { id, userId, title, description?, targetDate?, progress (0-100),
//                  status: 'active'|'completed'|'archived', createdAt, updatedAt }
//  CalendarEvent { id, userId, title, description?, start, end?, createdAt }
//  Document      { id, userId, name, filePath, fileSize (bytes), expiryDate?, createdAt }
//  Activity      { id, userId, action, detail?, createdAt }

import { prisma } from "@/lib/db";

export type TaskStatus = "todo" | "in_progress" | "done";

export interface UserDataSummary {
  tasksTotal: number;
  tasksDueToday: number;
  tasksOverdue: number;
  tasksCompletedThisWeek: number;
  tasksDueTodayList: { id: string; title: string; priority: string }[];
  tasksOverdueList: { id: string; title: string; dueDate: string | null }[];
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlyNet: number;
  topExpenseCategory: string | null;
  topExpenseCategoryAmount: number;
  expensesByCategory: { category: string; amount: number }[];
  goalsTotal: number;
  goalsActive: number;
  goalsNearDeadline: { id: string; title: string; deadline: string | null; progress: number }[];
  documentsExpiringSoon: { id: string; title: string; expiryDate: string | null }[];
  upcomingEvents: { id: string; title: string; startAt: string }[];
  monthLabel: string;
}

export interface ProposedAction {
  type: "create_task";
  payload: { title: string; dueDate?: string; priority?: "low" | "medium" | "high" };
}

export interface RuleReply {
  reply: string;
  suggestions?: string[];
  proposedAction?: ProposedAction | null;
}

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

function endOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(23, 59, 59, 999);
  return c;
}

function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "no date";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function fmtMoney(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const isDone = (t: { status: string }) => t.status === "done";

/** Load the user's tasks, transactions, goals, events and documents and
 *  return a serializable summary object. */
export async function analyzeUserData(userId: string): Promise<UserDataSummary> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekAgo = addDays(now, -7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const in30Days = addDays(now, 30);
  const in7Days = addDays(now, 7);

  const [tasks, transactions, goals, events, documents] = await Promise.all([
    prisma.task.findMany({ where: { userId }, orderBy: { dueDate: "asc" } }),
    prisma.transaction.findMany({
      where: { userId, date: { gte: monthStart, lte: monthEnd } },
    }),
    prisma.goal.findMany({ where: { userId }, orderBy: { targetDate: "asc" } }),
    prisma.calendarEvent.findMany({
      where: { userId, start: { gte: now, lte: in7Days } },
      orderBy: { start: "asc" },
    }),
    prisma.document.findMany({
      where: { userId, expiryDate: { gte: now, lte: in30Days } },
      orderBy: { expiryDate: "asc" },
    }),
  ]);

  const dueToday = tasks.filter(
    (t) => !isDone(t) && t.dueDate && t.dueDate >= todayStart && t.dueDate <= todayEnd,
  );
  const overdue = tasks.filter((t) => !isDone(t) && t.dueDate && t.dueDate < todayStart);
  const completedThisWeek = tasks.filter(
    (t) => isDone(t) && t.updatedAt >= weekAgo,
  );

  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  const byCategory = new Map<string, number>();
  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === "income") {
      monthlyIncome += amount;
    } else {
      monthlyExpenses += amount;
      byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + amount);
    }
  }
  const expensesByCategory = [...byCategory.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  const top = expensesByCategory[0] ?? null;

  const goalsNearDeadline = goals
    .filter((g) => g.status === "active" && g.targetDate && g.targetDate <= in30Days)
    .map((g) => ({
      id: g.id,
      title: g.title,
      deadline: g.targetDate ? g.targetDate.toISOString() : null,
      progress: g.progress ?? 0,
    }));

  return {
    tasksTotal: tasks.length,
    tasksDueToday: dueToday.length,
    tasksOverdue: overdue.length,
    tasksCompletedThisWeek: completedThisWeek.length,
    tasksDueTodayList: dueToday.map((t) => ({ id: t.id, title: t.title, priority: t.priority })),
    tasksOverdueList: overdue.map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    })),
    monthlyIncome,
    monthlyExpenses,
    monthlyNet: monthlyIncome - monthlyExpenses,
    topExpenseCategory: top?.category ?? null,
    topExpenseCategoryAmount: top?.amount ?? 0,
    expensesByCategory,
    goalsTotal: goals.length,
    goalsActive: goals.filter((g) => g.status === "active").length,
    goalsNearDeadline,
    documentsExpiringSoon: documents.map((d) => ({
      id: d.id,
      title: d.name,
      expiryDate: d.expiryDate ? d.expiryDate.toISOString() : null,
    })),
    upcomingEvents: events.map((e) => ({
      id: e.id,
      title: e.title,
      startAt: e.start.toISOString(),
    })),
    monthLabel: now.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

/** Rule-based reply: keyword/intent matching over the user's real data.
 *  Never invents figures — empty data is stated honestly. */
export async function ruleBasedReply(userId: string, message: string): Promise<RuleReply> {
  const s = await analyzeUserData(userId);
  const m = message.toLowerCase();

  const suggestions = [
    "What do I have due today?",
    "Summarize my spending",
    "What are my goals?",
  ];

  const taskList = (items: { title: string; priority?: string; dueDate?: string | null }[]) =>
    items.map((t) => `• ${t.title}`).join("\n");

  // --- Tasks due today ---
  if ((m.includes("due today") || m.includes("today")) && m.includes("task")) {
    if (s.tasksDueToday === 0) {
      return {
        reply: "You have no tasks due today. Enjoy the clear schedule — or add a task to get ahead.",
        suggestions,
      };
    }
    return {
      reply: `You have ${s.tasksDueToday} task${s.tasksDueToday === 1 ? "" : "s"} due today:\n${taskList(s.tasksDueTodayList)}`,
      suggestions,
    };
  }

  // --- Overdue tasks ---
  if (m.includes("overdue") || m.includes("late") || m.includes("missed")) {
    if (s.tasksOverdue === 0) {
      return { reply: "Good news — you have no overdue tasks.", suggestions };
    }
    return {
      reply: `You have ${s.tasksOverdue} overdue task${s.tasksOverdue === 1 ? "" : "s"}:\n${taskList(s.tasksOverdueList)}`,
      suggestions,
    };
  }

  // --- Spending on a specific category ("what did I spend on groceries") ---
  const spendOn = m.match(/spend(?:ing)? on (\w[\w\s]*?)(?:\?|$)/) ?? m.match(/spent on (\w[\w\s]*?)(?:\?|$)/);
  if (spendOn) {
    const asked = spendOn[1].trim();
    const hit = s.expensesByCategory.find((c) => c.category.toLowerCase().includes(asked) || asked.includes(c.category.toLowerCase()));
    if (!hit) {
      const known = s.expensesByCategory.length
        ? `Your expense categories this month are: ${s.expensesByCategory.map((c) => c.category).join(", ")}.`
        : `You have no expenses recorded for ${s.monthLabel}.`;
      return {
        reply: `I couldn't find any spending on "${asked}" in ${s.monthLabel}. ${known}`,
        suggestions,
      };
    }
    return {
      reply: `You spent ${fmtMoney(hit.amount)} on ${hit.category} in ${s.monthLabel}.`,
      suggestions,
    };
  }

  // --- Spending summary / budget ---
  if (m.includes("spend") || m.includes("expense") || m.includes("budget") || m.includes("money")) {
    if (s.monthlyIncome === 0 && s.monthlyExpenses === 0) {
      return {
        reply: `You have no transactions recorded for ${s.monthLabel} yet. Add some income or expenses and I can break them down for you.`,
        suggestions,
      };
    }
    const topLine = s.topExpenseCategory
      ? `Your biggest expense category is ${s.topExpenseCategory} at ${fmtMoney(s.topExpenseCategoryAmount)}.`
      : "";
    const over = s.monthlyExpenses > s.monthlyIncome && s.monthlyIncome > 0;
    const verdict = over
      ? `That means you're over budget this month — spending is ${fmtMoney(s.monthlyExpenses - s.monthlyIncome)} more than income.`
      : s.monthlyIncome > 0
        ? `You're within budget — ${fmtMoney(s.monthlyNet)} left over this month.`
        : "";
    return {
      reply: `In ${s.monthLabel}: income ${fmtMoney(s.monthlyIncome)}, expenses ${fmtMoney(s.monthlyExpenses)}. ${topLine} ${verdict}`.trim(),
      suggestions,
    };
  }

  // --- Goals ---
  if (m.includes("goal")) {
    if (s.goalsTotal === 0) {
      return {
        reply: "You haven't set any goals yet. Create one from the Goals page and I'll track it here.",
        suggestions,
      };
    }
    const lines = s.goalsNearDeadline
      .map((g) => `• ${g.title} — due ${fmtDate(g.deadline)} (${g.progress}% there)`)
      .join("\n");
    return {
      reply: `You have ${s.goalsActive} active goal${s.goalsActive === 1 ? "" : "s"} (${s.goalsTotal} total).` +
        (lines ? `\nNearing a deadline:\n${lines}` : "\nNone are near a deadline right now."),
      suggestions,
    };
  }

  // --- Calendar / events ---
  if (m.includes("calendar") || m.includes("event") || m.includes("schedule") || m.includes("meeting")) {
    if (s.upcomingEvents.length === 0) {
      return { reply: "Nothing on your calendar for the next 7 days.", suggestions };
    }
    const lines = s.upcomingEvents
      .map((e) => `• ${e.title} — ${fmtDate(e.startAt)}`)
      .join("\n");
    return { reply: `Coming up in the next 7 days:\n${lines}`, suggestions };
  }

  // --- Task suggestions (with a proposed write action) ---
  if (m.includes("suggest") && m.includes("task")) {
    const ideas: string[] = [];
    let proposedAction: ProposedAction | null = null;
    if (s.tasksOverdueList.length > 0) {
      const t = s.tasksOverdueList[0];
      ideas.push(`Clear your oldest overdue task: "${t.title}" (was due ${fmtDate(t.dueDate)}).`);
    }
    if (s.documentsExpiringSoon.length > 0) {
      const d = s.documentsExpiringSoon[0];
      ideas.push(`Renew "${d.title}" — it expires ${fmtDate(d.expiryDate)}.`);
      proposedAction = {
        type: "create_task",
        payload: {
          title: `Renew ${d.title}`,
          dueDate: d.expiryDate ?? undefined,
          priority: "high",
        },
      };
    }
    if (s.goalsNearDeadline.length > 0) {
      const g = s.goalsNearDeadline[0];
      ideas.push(`Push "${g.title}" forward — its deadline is ${fmtDate(g.deadline)} and you're ${g.progress}% there.`);
    }
    if (s.tasksDueTodayList.length > 0) {
      ideas.push(`Finish today's ${s.tasksDueToday} due task${s.tasksDueToday === 1 ? "" : "s"} before taking on anything new.`);
    }
    if (ideas.length === 0) {
      return {
        reply: "Nothing urgent on your plate — no overdue tasks, expiring documents, or goals near a deadline. A good day to plan ahead or tackle a long-term goal.",
        suggestions,
      };
    }
    return {
      reply: `Here's what I'd focus on:\n${ideas.map((i) => `• ${i}`).join("\n")}`,
      suggestions,
      proposedAction,
    };
  }

  // --- Progress / summary ---
  if (m.includes("summar") || m.includes("progress") || m.includes("how am i doing") || m.includes("overview") || m.includes("status")) {
    const parts = [
      `Tasks: ${s.tasksDueToday} due today, ${s.tasksOverdue} overdue, ${s.tasksCompletedThisWeek} completed this week.`,
      s.monthlyIncome === 0 && s.monthlyExpenses === 0
        ? "No transactions recorded this month."
        : `Money (${s.monthLabel}): ${fmtMoney(s.monthlyIncome)} in, ${fmtMoney(s.monthlyExpenses)} out.`,
      s.goalsTotal === 0
        ? "No goals set yet."
        : `${s.goalsActive} active goal${s.goalsActive === 1 ? "" : "s"}${s.goalsNearDeadline.length ? `, ${s.goalsNearDeadline.length} near a deadline` : ""}.`,
      s.documentsExpiringSoon.length
        ? `${s.documentsExpiringSoon.length} document${s.documentsExpiringSoon.length === 1 ? "" : "s"} expiring in the next 30 days.`
        : "No documents expiring soon.",
      s.upcomingEvents.length
        ? `${s.upcomingEvents.length} event${s.upcomingEvents.length === 1 ? "" : "s"} in the next 7 days.`
        : "Nothing on the calendar this week.",
    ];
    return { reply: parts.join("\n"), suggestions };
  }

  // --- Fallback ---
  return {
    reply: `Here's a quick snapshot:\n• Tasks due today: ${s.tasksDueToday} (${s.tasksOverdue} overdue)\n• This month: ${fmtMoney(s.monthlyIncome)} income, ${fmtMoney(s.monthlyExpenses)} expenses\n• Active goals: ${s.goalsActive}\n\nAsk me things like "what do I have due today?", "what did I spend on groceries?", or "suggest tasks for tomorrow".`,
    suggestions,
  };
}

/** OpenAI reply via plain fetch. Returns null when no key is configured
 *  or the call fails (caller falls back to the rule engine). */
export async function openAIReply(
  userId: string,
  message: string,
  contextSummary: UserDataSummary,
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are LifeOS, a personal life-management assistant. " +
              "Answer ONLY from the user's data summary below. Never invent numbers, tasks, transactions, goals, events or documents. " +
              "If the data is empty or doesn't cover the question, say so honestly and suggest what the user could add. " +
              "Be concise and friendly.\n\nUser data summary (JSON):\n" +
              JSON.stringify(contextSummary),
          },
          { role: "user", content: message },
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content?.trim();
    return content || null;
  } catch {
    return null;
  }
}

/** 3–5 short recommendations computed from real data. */
export async function generateRecommendations(userId: string): Promise<string[]> {
  const s = await analyzeUserData(userId);
  const recs: string[] = [];

  if (s.tasksOverdue > 0) {
    recs.push(
      `You have ${s.tasksOverdue} overdue task${s.tasksOverdue === 1 ? "" : "s"} — clear the oldest one today: "${s.tasksOverdueList[0]?.title ?? ""}".`,
    );
  }
  if (s.monthlyIncome > 0 && s.monthlyExpenses > s.monthlyIncome) {
    recs.push(
      `You're over budget in ${s.monthLabel} by ${fmtMoney(s.monthlyExpenses - s.monthlyIncome)}. Review ${s.topExpenseCategory ?? "your largest category"} spending first.`,
    );
  }
  if (s.monthlyIncome > 0 && s.monthlyExpenses > 0 && s.monthlyExpenses < s.monthlyIncome) {
    const rate = Math.round(((s.monthlyIncome - s.monthlyExpenses) / s.monthlyIncome) * 100);
    recs.push(`Your savings rate this month is ${rate}%. Consider moving the surplus toward a goal.`);
  }
  for (const g of s.goalsNearDeadline.slice(0, 2)) {
    recs.push(`Goal "${g.title}" is due ${fmtDate(g.deadline)} and you're ${g.progress}% there — schedule time for it this week.`);
  }
  for (const d of s.documentsExpiringSoon.slice(0, 2)) {
    recs.push(`"${d.title}" expires ${fmtDate(d.expiryDate)} — start the renewal process now.`);
  }
  if (s.tasksDueToday > 0) {
    recs.push(`You have ${s.tasksDueToday} task${s.tasksDueToday === 1 ? "" : "s"} due today — tackle the highest-priority one first.`);
  }
  if (recs.length === 0) {
    recs.push("Everything looks on track — no overdue tasks, budget overruns, or expiring documents. A good moment to set a new goal.");
  }
  return recs.slice(0, 5);
}
