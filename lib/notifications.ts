import { prisma as db } from "@/lib/db";

export type NotificationInput = {
  title: string;
  message: string;
  type: string;
  link?: string;
};

/** Create a notification for a user. */
export async function createNotification(userId: string, input: NotificationInput) {
  return db.notification.create({
    data: {
      userId,
      title: input.title,
      message: input.message,
      type: input.type,
      link: input.link ?? null,
      read: false,
    },
  });
}

/** Dedupe guard: has an identical title+link notification been created in the last 24h? */
async function alreadyNotified(userId: string, title: string, link: string | null) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const existing = await db.notification.findFirst({
    where: { userId, title, link, createdAt: { gte: since } },
  });
  return !!existing;
}

/**
 * Create reminder notifications for:
 * - documents expiring within the next 7 days
 * - tasks due today (not yet done)
 * - goals that are past 80% of the time to their deadline
 * Idempotent-ish: skips anything already notified on the same title+link in the last 24h.
 */
export async function checkExpiries(userId: string) {
  const now = new Date();
  const created: Awaited<ReturnType<typeof createNotification>>[] = [];

  // Documents expiring within 7 days
  const in7Days = new Date(now);
  in7Days.setDate(in7Days.getDate() + 7);
  const docs = await db.document.findMany({
    where: { userId, expiryDate: { gte: now, lte: in7Days } },
  });
  for (const doc of docs) {
    const title = `Document expiring soon: ${doc.name}`;
    const link = "/documents";
    if (await alreadyNotified(userId, title, link)) continue;
    const expiry = doc.expiryDate ? new Date(doc.expiryDate).toISOString().slice(0, 10) : "soon";
    created.push(
      await createNotification(userId, {
        title,
        message: `${doc.name} expires on ${expiry}. Renew or replace it before then.`,
        type: "document",
        link,
      })
    );
  }

  // Tasks due today
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const tasks = await db.task.findMany({
    where: {
      userId,
      status: { not: "done" },
      dueDate: { gte: startOfDay, lte: endOfDay },
    },
  });
  for (const task of tasks) {
    const title = `Task due today: ${task.title}`;
    const link = "/tasks";
    if (await alreadyNotified(userId, title, link)) continue;
    created.push(
      await createNotification(userId, {
        title,
        message: `"${task.title}" is due today.`,
        type: "task",
        link,
      })
    );
  }

  // Goals past 80% of the time to their deadline
  const goals = await db.goal.findMany({
    where: {
      userId,
      status: { not: "completed" },
      targetDate: { not: null },
    },
  });
  for (const goal of goals) {
    if (!goal.targetDate) continue;
    const target = new Date(goal.targetDate).getTime();
    const start = new Date(goal.createdAt).getTime();
    const total = target - start;
    if (total <= 0 || target <= now.getTime()) continue;
    const elapsed = (now.getTime() - start) / total;
    if (elapsed < 0.8) continue;
    const title = `Goal deadline approaching: ${goal.title}`;
    const link = "/goals";
    if (await alreadyNotified(userId, title, link)) continue;
    created.push(
      await createNotification(userId, {
        title,
        message: `"${goal.title}" is ${Math.round(elapsed * 100)}% through its time to the deadline (${new Date(target).toISOString().slice(0, 10)}) at ${goal.progress}% progress.`,
        type: "goal",
        link,
      })
    );
  }

  return created;
}
