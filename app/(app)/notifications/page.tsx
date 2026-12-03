"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Card, Badge, PageHeader, EmptyState } from "@/components/ui";
import { Bell, CheckCheck, Trash2 } from "lucide-react";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  read: boolean;
  createdAt: string;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/notifications");
    const json = await res.json();
    if (json.ok) setNotifications(json.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function markRead(n: Notification) {
    if (n.read) return;
    await fetch(`/api/notifications/${n.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    });
    load();
  }

  async function markAllRead() {
    await fetch("/api/notifications/mark-all-read", { method: "POST" });
    load();
  }

  async function remove(n: Notification) {
    await fetch(`/api/notifications/${n.id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.` : "You're all caught up."}
        actions={
          <Button variant="outline" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-gray-500">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <EmptyState title="No notifications" description="Reminders about expiring documents, due tasks and goal deadlines will show up here." />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`flex items-start gap-3 p-4 ${n.read ? "opacity-70" : "border-blue-300 bg-blue-50/50"}`}
            >
              <Bell className={`mt-0.5 h-5 w-5 shrink-0 ${n.read ? "text-gray-400" : "text-blue-600"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{n.title}</p>
                  {!n.read && <Badge variant="info">Unread</Badge>}
                  <Badge>{n.type}</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-600">{n.message}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {new Date(n.createdAt).toLocaleString()}
                  {n.link && (
                    <>
                      {" · "}
                      <a
                        href={n.link}
                        className="text-blue-600 hover:underline"
                        onClick={() => markRead(n)}
                      >
                        View
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                {!n.read && (
                  <Button variant="outline" onClick={() => markRead(n)}>
                    Mark read
                  </Button>
                )}
                <Button variant="ghost" onClick={() => remove(n)} aria-label="Delete notification">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
