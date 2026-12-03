// LifeOS — demo data for the landing dashboard preview.
// Illustrative mock, NOT the logged-in user's data. Dates are generated
// relative to today so the mock never goes stale (never a fixed past date).

export type DemoFocusItem = {
  time: string;
  title: string;
  note: string;
  done: boolean;
  dot: string;
};

export type DemoRing = {
  label: string;
  value: string;
  pct: number;
  color: string;
};

export type DemoSidebarItem = {
  icon:
    | "LayoutDashboard"
    | "CheckSquare"
    | "Wallet"
    | "FileText"
    | "Target"
    | "Briefcase"
    | "CalendarDays"
    | "BarChart3"
    | "Sparkles";
  label: string;
  active: boolean;
};

export function getDemoData() {
  // Goal due date: 45 days from today.
  const goalDue = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);
  const dueLabel = `Due ${goalDue.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}`;

  const focus: DemoFocusItem[] = [
    { time: "09:00", title: "Morning planning & review", note: "Plan the day in 3 focused blocks", done: true, dot: "#7c3aed" },
    { time: "11:00", title: "Deep work: product spec", note: "Draft the new onboarding flow", done: false, dot: "#f59e0b" },
    { time: "13:00", title: "Lunch + 20-min walk", note: "Step away from the screen", done: false, dot: "#14b8a6" },
    { time: "15:00", title: "Review monthly budget", note: "Check spending vs. plan", done: false, dot: "#3b82f6" },
  ];

  // Rings mirror the real dashboard's Habit Tracker card: this week's tasks
  // by category, completed vs. planned.
  const rings: DemoRing[] = [
    { label: "Workout", value: "3/4", pct: 75, color: "#7c3aed" },
    { label: "Read", value: "4/4", pct: 100, color: "#14b8a6" },
    { label: "Hydrate", value: "2/3", pct: 67, color: "#3b82f6" },
    { label: "Sleep", value: "3/3", pct: 100, color: "#f59e0b" },
  ];

  // Sidebar mirrors the real product modules (see Features), plus Overview.
  const sidebar: DemoSidebarItem[] = [
    { icon: "LayoutDashboard", label: "Overview", active: true },
    { icon: "CheckSquare", label: "Tasks", active: false },
    { icon: "Wallet", label: "Finance", active: false },
    { icon: "FileText", label: "Documents", active: false },
    { icon: "Target", label: "Goals", active: false },
    { icon: "Briefcase", label: "Career", active: false },
    { icon: "CalendarDays", label: "Calendar", active: false },
    { icon: "BarChart3", label: "Reports", active: false },
    { icon: "Sparkles", label: "AI Assistant", active: false },
  ];

  return {
    greeting: "Good morning",
    greetingNote: "A calmer, more intentional day starts here.",
    // Real screenshot slot: set src to a file under public/ (e.g.
    // "/screenshots/dashboard.png") and the preview shows the real
    // screenshot instead of the coded mockup. Leave null until a real
    // screenshot exists.
    screenshot: null as { src: string; alt: string } | null,
    focus,
    rings,
    aiTip: "break your work into 3 focused blocks today.",
    finance: { pct: 62, status: "On track this month", note: "Income ahead of plan" },
    goal: { title: "Launch personal website", pct: 60, dueLabel },
    sidebar,
  };
}

export type DemoData = ReturnType<typeof getDemoData>;
