"use client";

import Link from "next/link";
import { motion, type MotionProps } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  FileText,
  Lock,
  Menu,
  Orbit,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui";
import DashboardPreview from "@/components/landing/DashboardPreview";
import FaqAccordion from "@/components/landing/FaqAccordion";

const fadeUp: MotionProps = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" },
};

const FEATURES = [
  { icon: CheckSquare, title: "Tasks", text: "Capture, prioritize and finish what matters — with due dates, priorities and a calm daily focus list." },
  { icon: Wallet, title: "Finance", text: "Track income and expenses, set monthly budgets by category, and see exactly where your money goes." },
  { icon: FileText, title: "Documents", text: "Keep IDs, certificates and contracts in one vault — with expiry reminders before anything lapses." },
  { icon: Target, title: "Goals", text: "Turn big ambitions into milestones with progress tracking and gentle nudges as deadlines approach." },
  { icon: Briefcase, title: "Career", text: "Plan your next role with roadmaps, skill tracking and learning plans that build toward it." },
  { icon: CalendarDays, title: "Calendar", text: "Your day, week and events in one place — planned around your focus, not against it." },
  { icon: BarChart3, title: "Reports", text: "Weekly and monthly summaries of your time, money and progress — clear, honest, no noise." },
  { icon: Sparkles, title: "AI Assistant", text: "Ask in plain words. Get a plan, a summary, or a nudge — grounded in your real data." },
];

const STEPS = [
  { n: "1", title: "Add your life", text: "Tasks, expenses, documents, goals and events — add them in seconds, or import what you already have." },
  { n: "2", title: "See it clearly", text: "Your dashboard turns it all into one calm view: today's focus, your money, your progress." },
  { n: "3", title: "Let AI help", text: "LifeOS spots the budget about to break, the goal going quiet, the document about to expire — and tells you first." },
];

const BENEFITS = [
  { icon: Clock, title: "Hours back every week", text: "One place instead of five apps, five tabs and five notebooks. Less switching, more doing." },
  { icon: Zap, title: "Momentum you can see", text: "Streaks, rings and progress bars make small daily wins visible — and visible wins compound." },
  { icon: ShieldCheck, title: "Nothing slips through", text: "Expiry reminders, budget alerts and goal nudges catch the things you'd otherwise forget." },
  { icon: Lock, title: "Private by design", text: "Your life data stays yours. No ads, no selling your data, no training on your private notes." },
];

const FAQS = [
  { q: "What is LifeOS?", a: "LifeOS is one platform for every part of your life: tasks, money, documents, goals, career, calendar and reports — with an AI assistant that reads across all of it to help you plan better days." },
  { q: "Is the Free plan really free?", a: "Yes. The Free plan includes tasks, finance tracking, documents and up to 3 active goals, free forever. Pro ($9/month) unlocks unlimited everything, the AI assistant, and advanced reports." },
  { q: "How does the AI Assistant work?", a: "It looks at your actual tasks, budgets, goals and documents — not generic advice — and answers in plain words: what to focus on today, where your budget is leaking, or what to prepare for next week." },
  { q: "Can I import data from other apps?", a: "Yes. You can import tasks and transactions from CSV, and bring documents in by upload. Your data stays exportable too — no lock-in." },
  { q: "Is my data private?", a: "Yes. Your data is stored securely, never sold, and never used to train models. You can export or delete everything at any time from Settings." },
  { q: "Can I cancel Pro anytime?", a: "Anytime, in one click, from Billing. You keep Pro until the end of the paid month, then drop back to Free with all your data intact." },
];

const FREE_FEATURES = [
  "Unlimited tasks & calendar",
  "Income & expense tracking",
  "Document vault with expiry alerts",
  "Up to 3 active goals",
  "Weekly summary",
];
const PRO_FEATURES = [
  "Everything in Free",
  "Unlimited goals, roadmaps & skills",
  "AI Assistant with smart recommendations",
  "Monthly budgets & advanced reports",
  "Career roadmaps & learning plans",
  "Priority support",
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How It Works" },
    { href: "#pricing", label: "Pricing" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0D0D18] dark:bg-slate-950 dark:text-slate-100">
      {/* ------------------------------- Navbar ------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-black/[0.05] bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-white shadow-sm">
              <Orbit className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight">LifeOS</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0D0D18] dark:text-slate-300 dark:hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Button href="/login" variant="ghost">
              Log in
            </Button>
            <Button href="/signup">Get Started Free</Button>
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen ? (
          <nav className="border-t border-black/[0.05] px-4 py-3 md:hidden dark:border-slate-800" aria-label="Mobile">
            <div className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-full px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex gap-2">
                <Button href="/login" variant="outline" className="flex-1">
                  Log in
                </Button>
                <Button href="/signup" className="flex-1">
                  Get Started Free
                </Button>
              </div>
            </div>
          </nav>
        ) : null}
      </header>

      {/* -------------------------------- Hero -------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EEEEF4] via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-[#9BA4E2]/25 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
          <motion.div {...fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#555E9C]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#3F4266] shadow-sm dark:border-indigo-400/20 dark:bg-slate-900 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-[#555E9C] dark:text-indigo-300" />
              Your whole life, organized by AI
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
              One Platform.{" "}
              <span className="bg-gradient-to-r from-[#555E9C] via-[#6d28d9] to-[#7c3aed] bg-clip-text text-transparent">
                Every Part of Your Life.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Tasks, money, documents, goals, career and calendar — finally in one calm
              place, with an AI assistant that helps you focus on what matters today.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/signup" size="lg">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="#features" size="lg" variant="outline">
                See how it works
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              Free forever plan · No credit card required · Set up in 2 minutes
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="mx-auto mt-12 max-w-5xl"
          >
            <DashboardPreview />
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ Features ------------------------------ */}
      <section id="features" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#555E9C] dark:text-indigo-300">
              Features
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you juggle, in one place
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Eight modules that work together — so a goal knows your budget, a task
              knows your calendar, and your assistant knows all of it.
            </p>
          </motion.div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                {...fadeUp}
                transition={{ duration: 0.5, delay: (i % 4) * 0.08 }}
                className="rounded-[20px] border border-black/[0.05] bg-white p-6 shadow-[0_1px_3px_rgba(13,13,24,0.05)] transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#555E9C]/10 text-[#555E9C] dark:bg-indigo-950 dark:text-indigo-300">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {f.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- How It Works ---------------------------- */}
      <section id="how-it-works" className="scroll-mt-20 bg-[#EEEEF4] py-20 sm:py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#555E9C] dark:text-indigo-300">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Calm in three steps
            </h2>
          </motion.div>
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.n}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative rounded-[20px] bg-white p-7 shadow-[0_1px_3px_rgba(13,13,24,0.06)] dark:bg-slate-900"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-lg font-bold text-white">
                  {s.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- AI Assistant ----------------------------- */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3F4266] via-[#555E9C] to-[#7c3aed] p-8 text-white shadow-lg sm:p-12"
          >
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" /> AI Assistant
                </span>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Ask your life a question. Get a plan.
                </h2>
                <p className="mt-3 leading-relaxed text-white/85">
                  Not generic advice — answers grounded in your tasks, your budget, your
                  goals and your documents. Like a chief of staff who already knows
                  your week.
                </p>
                <div className="mt-6">
                  <Button href="/signup" variant="secondary" size="lg">
                    Try the AI Assistant <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  "“What should I focus on today?”",
                  "“Am I on track with my budget?”",
                  "“Which documents expire this month?”",
                ].map((q) => (
                  <div
                    key={q}
                    className="rounded-2xl bg-white/10 px-5 py-4 text-sm font-medium backdrop-blur-sm"
                  >
                    {q}
                  </div>
                ))}
                <div className="rounded-2xl bg-white px-5 py-4 text-sm leading-relaxed text-[#0D0D18] shadow">
                  <span className="font-semibold text-[#3F4266]">LifeOS AI: </span>
                  You have 3 tasks due today and you&apos;re at 62% of your budget.
                  Start with the product spec — it unblocks two other tasks.
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ Benefits ------------------------------ */}
      <section className="pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#555E9C] dark:text-indigo-300">
              Benefits
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Why people switch to LifeOS
            </h2>
          </motion.div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b, i) => (
              <motion.div key={b.title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.08 }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#555E9C]/10 text-[#555E9C] dark:bg-indigo-950 dark:text-indigo-300">
                  <b.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {b.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Pricing ------------------------------ */}
      <section id="pricing" className="scroll-mt-20 bg-[#EEEEF4] py-20 sm:py-24 dark:bg-slate-900/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#555E9C] dark:text-indigo-300">
              Pricing
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Start free. Upgrade when it pays for itself.
            </h2>
          </motion.div>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            <motion.div
              {...fadeUp}
              className="rounded-[24px] border border-black/[0.05] bg-white p-8 shadow-[0_1px_3px_rgba(13,13,24,0.06)] dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-lg font-semibold">Free</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Everything you need to get organized.
              </p>
              <p className="mt-5">
                <span className="text-5xl font-bold tracking-tight">$0</span>
                <span className="ml-1 text-sm text-slate-500">/ forever</span>
              </p>
              <ul className="mt-6 space-y-3">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button href="/signup" variant="outline" size="lg" className="w-full">
                  Get Started Free
                </Button>
              </div>
            </motion.div>
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative rounded-[24px] bg-gradient-to-br from-[#3F4266] to-[#7c3aed] p-8 text-white shadow-lg"
            >
              <span className="absolute -top-3.5 right-6 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#3F4266] shadow">
                Most Popular
              </span>
              <h3 className="text-lg font-semibold">Pro</h3>
              <p className="mt-1 text-sm text-white/80">
                The full LifeOS, with AI doing the heavy lifting.
              </p>
              <p className="mt-5">
                <span className="text-5xl font-bold tracking-tight">$9</span>
                <span className="ml-1 text-sm text-white/80">/ month</span>
              </p>
              <ul className="mt-6 space-y-3">
                {PRO_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button href="/signup" variant="secondary" size="lg" className="w-full">
                  Start 14-day free trial
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --------------------------------- FAQ -------------------------------- */}
      <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#555E9C] dark:text-indigo-300">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Questions, answered
            </h2>
          </motion.div>
          <motion.div {...fadeUp} className="mt-10">
            <FaqAccordion items={FAQS} />
          </motion.div>
        </div>
      </section>

      {/* --------------------------- Final CTA + footer ------------------------ */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="rounded-[28px] bg-[#0D0D18] px-8 py-14 text-center text-white dark:bg-slate-900"
          >
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              Progress over perfection. Start building a life you love.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">
              Join LifeOS free today — your tasks, money, goals and documents, finally
              in one calm place.
            </p>
            <div className="mt-7">
              <Button href="/signup" size="lg">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-black/[0.05] py-12 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xs">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-white shadow-sm">
                  <Orbit className="h-5 w-5" />
                </span>
                <span className="text-xl font-bold tracking-tight">LifeOS</span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                One Platform. Every Part of Your Life.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              <div>
                <p className="text-sm font-semibold">Product</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  <li><a href="#features" className="hover:text-[#0D0D18] dark:hover:text-white">Features</a></li>
                  <li><a href="#pricing" className="hover:text-[#0D0D18] dark:hover:text-white">Pricing</a></li>
                  <li><a href="#faq" className="hover:text-[#0D0D18] dark:hover:text-white">FAQ</a></li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold">Account</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  <li><Link href="/login" className="hover:text-[#0D0D18] dark:hover:text-white">Log in</Link></li>
                  <li><Link href="/signup" className="hover:text-[#0D0D18] dark:hover:text-white">Sign up</Link></li>
                  <li><Link href="/billing" className="hover:text-[#0D0D18] dark:hover:text-white">Billing</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold">Support</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  <li><Link href="/profile" className="hover:text-[#0D0D18] dark:hover:text-white">Help &amp; Support</Link></li>
                  <li><Link href="/dashboard" className="hover:text-[#0D0D18] dark:hover:text-white">Dashboard</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <p className="mt-10 border-t border-black/[0.05] pt-6 text-xs text-slate-400 dark:border-slate-800">
            © {new Date().getFullYear()} LifeOS. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
