// LifeOS — public landing content.
// All marketing copy for the home page lives here (typed), never inline in
// JSX. Feature icons are string keys; the page maps them to lucide icons.
// Claim fixes (Phase 3) are noted inline where copy was corrected.

export type FeatureIconName =
  | "CheckSquare"
  | "Wallet"
  | "FileText"
  | "Target"
  | "Briefcase"
  | "CalendarDays"
  | "BarChart3"
  | "Sparkles";

export type Feature = {
  slug: string;
  icon: FeatureIconName;
  title: string;
  /** Short card text (home page). */
  text: string;
  /** Longer intro for the dedicated /features/<slug> page. */
  intro: string;
  /** Benefit bullets for the feature page. */
  benefits: string[];
};

export const heroContent = {
  badge: "Your whole life, organized by AI",
  titleStart: "One Platform.",
  titleHighlight: "Every Part of Your Life.",
  subcopy:
    "Tasks, money, documents, goals, career and calendar — finally in one calm place, with an AI assistant that helps you focus on what matters today.",
  primaryCta: { label: "Get Started Free", href: "/signup" },
  secondaryCta: { label: "See how it works", href: "#how-it-works" },
  microcopy: "Free forever plan · No credit card required · Set up in 2 minutes",
} as const;

export const featuresSection = {
  eyebrow: "Features",
  title: "Everything you juggle, in one place",
  // Phase 3: was "Eight modules that work together — so a goal knows your
  // budget, a task knows your calendar, and your assistant knows all of it."
  // No cross-module linkage exists; the modules share one dashboard and the
  // AI assistant reads across all of them.
  intro:
    "Eight modules in one dashboard — your tasks, money, documents, goals and calendar, with an AI assistant that reads across all of it.",
} as const;

export const features: Feature[] = [
  {
    slug: "tasks",
    icon: "CheckSquare",
    title: "Tasks",
    text: "Capture, prioritize and finish what matters — with due dates, priorities and a calm daily focus list.",
    intro:
      "A calm daily focus list for everything you need to do — capture a task in seconds, give it a due date and a priority, and watch it move from to-do to done.",
    benefits: [
      "Due dates, priorities and categories on every task",
      "A daily focus list that shows what matters today",
      "One-click complete, with your progress tracked",
      "Search and filter across all your tasks",
    ],
  },
  {
    slug: "finance",
    icon: "Wallet",
    title: "Finance",
    text: "Track income and expenses, set monthly budgets by category, and see exactly where your money goes.",
    intro:
      "Income and expenses in one place, with monthly budgets per category and a clear view of where your money actually goes.",
    benefits: [
      "Income and expense tracking by category",
      "Monthly budgets with spent-vs-limit progress bars",
      "A dashboard view of this month at a glance",
      "Reports that show your top spending categories",
    ],
  },
  {
    slug: "documents",
    icon: "FileText",
    title: "Documents",
    text: "Keep IDs, certificates and contracts in one vault — with expiry reminders before anything lapses.",
    intro:
      "IDs, certificates and contracts in one secure vault, with expiry dates that the dashboard and notifications keep an eye on for you.",
    benefits: [
      "Upload and organize any document",
      "Expiry dates with 'expiring soon' badges",
      "In-app reminders before anything lapses",
      "Download your files whenever you need them",
    ],
  },
  {
    slug: "goals",
    icon: "Target",
    title: "Goals",
    text: "Turn big ambitions into milestones with progress tracking and gentle nudges as deadlines approach.",
    intro:
      "Big ambitions become milestones with progress you can see — and a nudge when a deadline starts getting close.",
    benefits: [
      "Milestones that break big goals into steps",
      "Progress tracking on every goal",
      "Deadline reminders before time runs out",
      "Your goals feed the AI assistant's daily plan",
    ],
  },
  {
    slug: "career",
    icon: "Briefcase",
    title: "Career",
    text: "Plan your next role with roadmaps, skill tracking and learning plans that build toward it.",
    intro:
      "Plan your next role deliberately: roadmaps for where you're headed, skills with levels, and learning plans that build toward them.",
    benefits: [
      "Career roadmaps with learning plans",
      "Skill tracking with levels",
      "Learning plans that build toward a target role",
      "Your career goals sit next to your life goals",
    ],
  },
  {
    slug: "calendar",
    icon: "CalendarDays",
    title: "Calendar",
    text: "Your day, week and events in one place — planned around your focus, not against it.",
    intro:
      "Your day, week and events in one place — a month view with day detail, so plans sit next to the tasks that make them happen.",
    benefits: [
      "Month view with day-by-day detail",
      "Events with times, types and notes",
      "Your tasks and events side by side",
      "Upcoming events on your dashboard",
    ],
  },
  {
    slug: "reports",
    icon: "BarChart3",
    title: "Reports",
    text: "Weekly and monthly summaries of your time, money and progress — clear, honest, no noise.",
    intro:
      "Weekly and monthly summaries built from your real data — tasks completed, money in and out, and goals moving forward. Printable, no noise.",
    benefits: [
      "Weekly summaries of the last 7 days",
      "Monthly summaries for the current month",
      "Tasks, money and goals in one report",
      "Printable — no PDF export yet",
    ],
  },
  {
    slug: "ai-assistant",
    icon: "Sparkles",
    title: "AI Assistant",
    text: "Ask in plain words. Get a plan, a summary, or a nudge — grounded in your real data.",
    intro:
      "Ask in plain words and get answers from your real data — what to focus on today, where your budget stands, or which documents expire soon.",
    benefits: [
      "Answers grounded in your tasks, budgets, goals and documents",
      "Daily focus, budget and deadline summaries",
      "Creates a task for you when you confirm it in chat",
      "Built-in assistant works without any setup; add an OpenAI key for OpenAI replies",
    ],
  },
];

export const howItWorksSection = {
  eyebrow: "How It Works",
  title: "Calm in three steps",
  steps: [
    {
      n: "1",
      title: "Add your life",
      // Phase 3: was "…or import what you already have." No CSV import exists.
      text: "Tasks, expenses, documents, goals and events — add them in seconds.",
    },
    {
      n: "2",
      title: "See it clearly",
      text: "Your dashboard turns it all into one calm view: today's focus, your money, your progress.",
    },
    {
      n: "3",
      title: "Let AI help",
      // Phase 3: was "LifeOS spots the budget about to break… and tells you
      // first." Nothing proactively "tells you first"; the dashboard and the
      // AI assistant show you what needs attention.
      text: "Your dashboard and AI assistant show you what needs attention — the budget running hot, the goal going quiet, the document about to expire.",
    },
  ],
} as const;

export const aiSection = {
  eyebrow: "AI Assistant",
  title: "Ask your life a question. Get a plan.",
  text: "Not generic advice — answers grounded in your tasks, your budget, your goals and your documents. Like a chief of staff who already knows your week.",
  exampleQuestions: [
    "“What should I focus on today?”",
    "“Am I on track with my budget?”",
    "“Which documents expire this month?”",
  ],
  exampleAnswer:
    "You have 3 tasks due today and you're at 62% of your budget. Start with the product spec — it unblocks two other tasks.",
} as const;

export const benefitsSection = {
  eyebrow: "Benefits",
  title: "Why people switch to LifeOS",
  benefits: [
    {
      icon: "Clock",
      title: "Hours back every week",
      text: "One place instead of five apps, five tabs and five notebooks. Less switching, more doing.",
    },
    {
      icon: "Zap",
      title: "Momentum you can see",
      // Phase 3: was "Streaks, rings and progress bars…". No streak feature exists.
      text: "Rings and progress bars make small daily wins visible — and visible wins compound.",
    },
    {
      icon: "ShieldCheck",
      title: "Nothing slips through",
      // Phase 3: was "Expiry reminders, budget alerts and goal nudges…".
      // Budget alerts are not emitted yet (bars only); expiry reminders and
      // goal nudges are real in-app notifications.
      text: "Expiry reminders and goal nudges catch the things you'd otherwise forget — and budgets stay visible at a glance.",
    },
    {
      icon: "Lock",
      title: "Private by design",
      text: "Your life data stays yours. No ads, no selling your data, no training on your private notes.",
    },
  ],
} as const;

export const pricingSection = {
  eyebrow: "Pricing",
  title: "Start free. Upgrade when it pays for itself.",
} as const;

export const faqSection = {
  eyebrow: "FAQ",
  title: "Questions, answered",
} as const;

export const testimonialsSection = {
  eyebrow: "Testimonials",
  title: "What people say about LifeOS",
} as const;

export const faqs: { q: string; a: string }[] = [
  {
    q: "What is LifeOS?",
    a: "LifeOS is one platform for every part of your life: tasks, money, documents, goals, career, calendar and reports — with an AI assistant that reads across all of it to help you plan better days.",
  },
  {
    q: "Is the Free plan really free?",
    // Phase 3: rewritten from the old answer (claimed "up to 3 active goals"
    // and that Pro "unlocks the AI assistant" — neither is true in code:
    // there is no goal cap, and Free already gets 10 AI messages a day).
    a: "Yes. The Free plan includes tasks, finance tracking, documents, habit and goal tracking, 10 AI assistant messages a day and 100 MB of document storage, free forever. Pro ($9/month) unlocks unlimited AI messages, 5 GB of storage, and advanced finance insights and reports.",
  },
  {
    q: "How does the AI Assistant work?",
    a: "It looks at your actual tasks, budgets, goals and documents — not generic advice — and answers in plain words: what to focus on today, where your budget is leaking, or what to prepare for next week.",
  },
  {
    q: "Can I import data from other apps?",
    // Phase 3: was "Yes. You can import tasks and transactions from CSV…"
    // No CSV import or data export exists yet.
    a: "Not yet — CSV import is coming soon. Today you can bring documents in by upload, and delete any item at any time. Full data export is on the roadmap too.",
  },
  {
    q: "Is my data private?",
    // Phase 3: was "…never used to train models. You can export or delete
    // everything at any time from Settings." No export or delete-everything
    // exists; see the Privacy Policy for the full picture.
    a: "Yes. Your data is stored securely and never sold. You can delete any item at any time; full export and account deletion are coming soon. Read the Privacy Policy for the details.",
  },
  {
    q: "Can I cancel Pro anytime?",
    // Phase 3: was "Anytime, in one click, from Billing. You keep Pro until
    // the end of the paid month…" — false: there is no paid subscription
    // yet (checkout is not connected), only an instant downgrade to Free.
    a: "Paid checkout is coming soon — Stripe isn't connected yet, so there is no subscription to cancel today. When Pro billing opens, you will be able to switch back to the Free plan anytime from Billing, with all your data intact.",
  },
];

export const finalCta = {
  title: "Progress over perfection. Start building a life you love.",
  text: "Join LifeOS free today — your tasks, money, goals and documents, finally in one calm place.",
  cta: { label: "Get Started Free", href: "/signup" },
} as const;

/**
 * Comparison table — structure only. LifeOS values are filled from the real
 * product; competitors are filled in by the owner (see
 * CHANGELOG-SEO-REFACTOR.md). Renders nothing until at least one competitor
 * is provided.
 */
export const compareContent = {
  eyebrow: "Why LifeOS",
  title: "How LifeOS compares",
  rows: [
    { label: "Tasks, finance, documents & goals", lifeos: "Included" },
    { label: "Career roadmaps & skill tracking", lifeos: "Included" },
    { label: "Calendar & reports", lifeos: "Included" },
    { label: "AI assistant grounded in your data", lifeos: "Included" },
    { label: "Free plan", lifeos: "$0 forever" },
    { label: "No ads, no data selling", lifeos: "Included" },
  ],
  competitors: [] as { name: string; values: string[] }[],
} as const;

/**
 * Testimonials — placeholder only. Nothing renders until the owner adds
 * real testimonials (name, role, quote). Never invent these.
 */
export const testimonials: { name: string; role: string; quote: string }[] = [];
