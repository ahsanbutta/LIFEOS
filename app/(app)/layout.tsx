import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";

/** Authenticated pages are never indexed. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Authenticated app shell: white sidebar + topbar + content area.
 * Server component: redirects to /login when there is no session, and
 * fetches the sidebar badge counts (open tasks, unread notifications).
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const [openTasks, unreadNotifications] = await Promise.all([
    prisma.task.count({
      where: { userId: session.userId, status: { notIn: ["done", "completed"] } },
    }),
    prisma.notification.count({
      where: { userId: session.userId, read: false },
    }),
  ]);

  return (
    <div className="flex min-h-screen bg-[#EEEEF4] text-[#0D0D18] dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        role={session.role}
        plan={session.plan}
        userName={session.name}
        userEmail={session.email}
        openTasks={openTasks}
        unreadNotifications={unreadNotifications}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          user={{ name: session.name, email: session.email }}
          unreadCount={unreadNotifications}
        />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
