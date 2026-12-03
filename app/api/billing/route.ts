import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PLANS, STRIPE_CONFIGURED, getPlan, getPlanKey } from "@/lib/billing";

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

/** GET /api/billing — current plan, limits, usage, Stripe status. */
export async function GET() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.userId;
  const planKey = getPlanKey(session);
  const plan = getPlan(session);

  const aiMessagesToday = await prisma.activity.count({
    where: { userId, action: "ai_chat", createdAt: { gte: startOfDay(new Date()) } },
  });

  // Real storage usage: sum of Document.fileSize (bytes) → MB.
  const storage = await prisma.document.aggregate({
    where: { userId },
    _sum: { fileSize: true },
  });
  const storageUsedMB = Math.round(((storage._sum.fileSize ?? 0) / (1024 * 1024)) * 100) / 100;

  return NextResponse.json({
    ok: true,
    data: {
      plan: planKey,
      planName: plan.name,
      limits: {
        aiMessagesPerDay: plan.aiMessagesPerDay === Infinity ? null : plan.aiMessagesPerDay,
        aiMessagesUnlimited: !Number.isFinite(plan.aiMessagesPerDay),
        storageMB: plan.storageMB,
      },
      usage: { aiMessagesToday, storageUsedMB },
      plans: PLANS,
      stripeConfigured: STRIPE_CONFIGURED,
    },
  });
}

const patchSchema = z.object({
  plan: z.literal("free"),
});

/** PATCH /api/billing — downgrade to the Free plan.
 *  Upgrades go through POST /api/billing/checkout (Stripe), never here. */
export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Only downgrading to the Free plan is supported here. Use checkout to upgrade to Pro." },
      { status: 400 },
    );
  }

  const user = await prisma.user.update({
    where: { id: session.userId },
    data: { plan: "free" },
    select: { id: true, plan: true },
  });

  return NextResponse.json({ ok: true, data: { plan: user.plan } });
}
