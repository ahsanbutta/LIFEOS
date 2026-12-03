"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckSquare,
  CreditCard,
  FileText,
  HeartPulse,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Bell,
  Orbit,
  Settings,
  ShieldCheck,
  Sparkles,
  Wallet,
  Target,
  X,
} from "lucide-react";
import { cn } from "@/lib/format";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
};

/**
 * Sidebar navigation. Matches the reference layout (Overview, Planner, Tasks,
 * Calendar, Goals, Finance, Wellness, Documents, AI Assistant; bottom:
 * Settings, Help & Support) merged with the LifeOS route contract
 * (Career, Reports, Notifications, Billing, Profile, Admin).
 *
 * Routing notes:
 * - Planner has no separate module, so it links to /calendar (same as Calendar).
 * - Wellness has no module; it links to the Wellness card on the dashboard
 *   (/dashboard#wellness).
 * - Settings links to /profile; Help & Support links to /profile (support
 *   requests live there). Admin is shown only when role === "admin".
 */
const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/calendar", label: "Planner", icon: ListChecks },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/dashboard#wellness", label: "Wellness", icon: HeartPulse },
  { href: "/career", label: "Career", icon: Briefcase },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/assistant", label: "AI Assistant", icon: Sparkles },
];

const BOTTOM_NAV: NavItem[] = [
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/profile", label: "Settings", icon: Settings },
  { href: "/profile", label: "Help & Support", icon: HelpCircle },
  { href: "/admin", label: "Admin", icon: ShieldCheck, adminOnly: true },
];

function NavList({
  items,
  pathname,
  openTasks,
  unreadNotifications,
}: {
  items: NavItem[];
  pathname: string;
  openTasks: number;
  unreadNotifications: number;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : item.href.includes("#")
              ? false
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const badge =
          item.href === "/tasks"
            ? openTasks
            : item.href === "/notifications"
              ? unreadNotifications
              : item.badge;
        const Icon = item.icon;
        return (
          <li key={`${item.href}-${item.label}`}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#555E9C]/10 text-[#3F4266] dark:bg-indigo-950 dark:text-indigo-200"
                  : "text-slate-600 hover:bg-[#EEEEF4] hover:text-[#0D0D18] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive ? "text-[#555E9C] dark:text-indigo-300" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300",
                )}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {badge != null && badge > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#555E9C] px-1.5 text-[11px] font-semibold text-white">
                  {badge > 99 ? "99+" : badge}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar({
  role,
  plan,
  userName,
  userEmail,
  openTasks = 0,
  unreadNotifications = 0,
}: {
  role: string;
  plan: string;
  userName: string | null;
  userEmail: string;
  openTasks?: number;
  unreadNotifications?: number;
}) {
  const pathname = usePathname();
  const toggleRef = useRef<HTMLInputElement>(null);

  // Close the mobile drawer after a nav tap.
  const closeMobile = () => {
    if (toggleRef.current) toggleRef.current.checked = false;
  };

  const initials = (userName ?? userEmail)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const bottomNav = BOTTOM_NAV.filter((item) => !item.adminOnly || role === "admin");

  return (
    <>
      {/* Hidden checkbox drives the mobile drawer (label toggles live in Topbar). */}
      <input
        ref={toggleRef}
        id="lifeos-sidebar-toggle"
        type="checkbox"
        className="peer sr-only"
        aria-hidden
        tabIndex={-1}
      />

      <aside className="fixed inset-y-0 left-0 z-40 flex w-[272px] -translate-x-full flex-col border-r border-black/[0.04] bg-white transition-transform duration-300 peer-checked:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900">
        {/* Logo */}
        <div className="flex items-center justify-between px-5 pb-2 pt-6">
          <Link href="/dashboard" onClick={closeMobile} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#555E9C] to-[#7c3aed] text-white shadow-sm">
              <Orbit className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight text-[#0D0D18] dark:text-white">
              LifeOS
            </span>
          </Link>
          <label
            htmlFor="lifeos-sidebar-toggle"
            className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </label>
        </div>

        {/* Main nav */}
        <nav
          aria-label="Primary"
          onClick={closeMobile}
          className="flex-1 overflow-y-auto px-3 py-4"
        >
          <NavList
            items={MAIN_NAV}
            pathname={pathname}
            openTasks={openTasks}
            unreadNotifications={unreadNotifications}
          />
          <div className="my-4 border-t border-black/[0.05] dark:border-slate-800" />
          <NavList
            items={bottomNav}
            pathname={pathname}
            openTasks={openTasks}
            unreadNotifications={unreadNotifications}
          />
        </nav>

        {/* User card with plan */}
        <div className="p-3">
          <Link
            href="/profile"
            onClick={closeMobile}
            className="flex items-center gap-3 rounded-2xl bg-[#EEEEF4] p-3 transition-colors hover:bg-[#e3e3ef] dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#555E9C] text-sm font-semibold text-white">
              {initials || "?"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[#0D0D18] dark:text-white">
                {userName ?? "LifeOS user"}
              </span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                {userEmail}
              </span>
            </span>
            <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold capitalize text-[#555E9C] dark:bg-slate-900 dark:text-indigo-300">
              {plan}
            </span>
          </Link>
        </div>
      </aside>

      {/* Mobile backdrop (clicking closes the drawer). */}
      <label
        htmlFor="lifeos-sidebar-toggle"
        aria-hidden
        className="fixed inset-0 z-30 hidden bg-[#0D0D18]/40 peer-checked:block lg:hidden"
      />
    </>
  );
}
