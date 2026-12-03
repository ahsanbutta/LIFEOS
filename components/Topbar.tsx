"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarPlus,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  Target,
  ListChecks,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/format";

const NEW_ITEMS = [
  { href: "/tasks", label: "New Task", icon: ListChecks },
  { href: "/finance", label: "Add Expense", icon: Wallet },
  { href: "/goals", label: "New Goal", icon: Target },
  { href: "/calendar", label: "New Event", icon: CalendarPlus },
];

/** Tiny client-side dark-mode toggle: flips the `dark` class on <html> and
 *  persists the choice to localStorage. Note: `dark:` classes only take
 *  effect once tailwind.config sets darkMode: "class" (workstream A owns it).
 */
function DarkModeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("lifeos-theme");
    const isDark =
      stored != null
        ? stored === "dark"
        : document.documentElement.classList.contains("dark");
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("lifeos-theme", next ? "dark" : "light");
  };

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-[#EEEEF4] hover:text-[#0D0D18] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export default function Topbar({
  user,
  unreadCount = 0,
}: {
  user: { name: string | null; email: string };
  unreadCount?: number;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const newMenuRef = useRef<HTMLDivElement>(null);

  // Close the "+ New" menu on outside click.
  useEffect(() => {
    if (!newOpen) return;
    const onClick = (e: MouseEvent) => {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target as Node)) {
        setNewOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [newOpen]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/tasks?q=${encodeURIComponent(q)}` : "/tasks");
  };

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const initials = (user.name ?? user.email)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-20 border-b border-black/[0.04] bg-[#EEEEF4]/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="flex items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Mobile menu toggle (drives the hidden checkbox in Sidebar). */}
        <label
          htmlFor="lifeos-sidebar-toggle"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-600 hover:bg-white lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </label>

        {/* Search — center, per the reference top bar. */}
        <form
          onSubmit={onSearch}
          role="search"
          className="relative mx-auto w-full max-w-xl flex-1"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search anything… (tasks, notes, files, people)"
            aria-label="Search anything"
            className="h-11 w-full rounded-full border border-transparent bg-white pl-11 pr-4 text-sm text-[#0D0D18] shadow-[0_1px_3px_rgba(13,13,24,0.06)] outline-none transition placeholder:text-slate-400 focus:border-[#555E9C]/40 focus:ring-2 focus:ring-[#555E9C]/15 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </form>

        {/* Notification bell */}
        <Link
          href="/notifications"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_1px_3px_rgba(13,13,24,0.06)] transition-colors hover:text-[#0D0D18] dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
          ) : null}
        </Link>

        <DarkModeToggle />

        {/* "+ New" quick-create menu */}
        <div ref={newMenuRef} className="relative shrink-0">
          <button
            onClick={() => setNewOpen((v) => !v)}
            aria-expanded={newOpen}
            aria-haspopup="menu"
            className="flex h-10 items-center gap-1.5 rounded-full bg-[#555E9C] px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3F4266] sm:px-4"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </button>
          {newOpen ? (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-black/[0.05] bg-white py-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              {NEW_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setNewOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-[#EEEEF4] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Icon className="h-4 w-4 text-[#555E9C] dark:text-indigo-300" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* User chip + logout */}
        <div className="hidden shrink-0 items-center gap-2 border-l border-black/[0.06] pl-3 md:flex dark:border-slate-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-xs font-semibold text-white">
            {initials || "?"}
          </span>
          <span className="hidden max-w-[160px] leading-tight lg:block">
            <span className="block truncate text-sm font-semibold text-[#0D0D18] dark:text-white">
              {user.name ?? "LifeOS user"}
            </span>
            <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email}
            </span>
          </span>
          <button
            onClick={logout}
            disabled={loggingOut}
            aria-label="Log out"
            title="Log out"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-white hover:text-red-600 dark:text-slate-300 dark:hover:bg-slate-800",
              loggingOut && "opacity-50",
            )}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
