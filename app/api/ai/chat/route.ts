import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { analyzeUserData, openAIReply, ruleBasedReply, type ProposedAction } from "@/lib/ai";
import { canUseAI, getPlanKey } from "@/lib/billing";

const bodySchema = z.object({
  message: z.string().min(1, "Message is required").max(4000),
  confirmAction: z.boolean().optional(),
  action: z
    .object({
      type: z.literal("create_task"),
      payload: z.object({
        title: z.string().min(1),
        dueDate: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
      }),
    })
    .optional(),
});

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

async function countAiToday(userId: string): Promise<number> {
  return prisma.activity.count({
    where: { userId, action: "ai_chat", createdAt: { gte: startOfDay(new Date()) } },
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.userId;

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }
  const { message, confirmAction, action } = parsed.data;

  // --- Confirmed write action: execute it (never execute without confirmation) ---
  if (confirmAction === true && action) {
    if (action.type === "create_task") {
      const task = await prisma.task.create({
        data: {
          userId,
          title: action.payload.title,
          status: "todo",
          priority: (action.payload.priority ?? "medium").toLowerCase(),
          dueDate: action.payload.dueDate ? new Date(action.payload.dueDate) : null,
        },
      });
      await prisma.activity.create({
        data: { userId, action: "ai_chat" },
      });
      return NextResponse.json({
        ok: true,
        data: {
          reply: `Done — I created the task "${task.title}"${task.dueDate ? ` due ${task.dueDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}.`,
          actionExecuted: { type: "create_task", taskId: task.id },
          aiProvider: process.env.OPENAI_API_KEY ? "openai" : "rules",
          aiConfigured: Boolean(process.env.OPENAI_API_KEY),
        },
      });
    }
  }

  // --- Daily limit for free-plan users (DB Activity rows, persisted) ---
  const planKey = getPlanKey(session);
  const usedToday = await countAiToday(userId);
  if (!canUseAI(session, usedToday)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Daily AI limit reached (10 messages/day on the Free plan). Upgrade to Pro for unlimited AI messages.",
        plan: planKey,
        usage: { aiMessagesToday: usedToday, limit: 10 },
      },
      { status: 429 },
    );
  }

  // --- Reply: prefer OpenAI when configured, rule engine otherwise / on error ---
  const summary = await analyzeUserData(userId);
  const aiConfigured = Boolean(process.env.OPENAI_API_KEY);
  let reply: string | null = null;
  let provider: "openai" | "rules" = "rules";
  const ruleResult = await ruleBasedReply(userId, message);

  if (aiConfigured) {
    const aiReply = await openAIReply(userId, message, summary);
    if (aiReply) {
      reply = aiReply;
      provider = "openai";
    }
  }
  if (reply === null) {
    reply = ruleResult.reply;
    provider = "rules";
  }

  await prisma.activity.create({
    data: { userId, action: "ai_chat" },
  });

  const proposedAction: ProposedAction | null = ruleResult.proposedAction ?? null;

  return NextResponse.json({
    ok: true,
    data: {
      reply,
      suggestions: ruleResult.suggestions ?? [],
      proposedAction,
      needsConfirmation: proposedAction !== null,
      aiProvider: provider,
      aiConfigured,
    },
  });
}
