import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  start: z.string().min(1, "Start date/time is required"),
  end: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  type: z.string().optional().default("event"),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const type = searchParams.get("type");
  const where: Record<string, unknown> = { userId: session.userId };
  if (type) where.type = type;
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const start = new Date(`${month}-01T00:00:00`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    where.start = { gte: start, lt: end };
  }
  const events = await db.calendarEvent.findMany({
    where: where as never,
    orderBy: { start: "asc" },
  });
  return NextResponse.json({ ok: true, data: events });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  if (Number.isNaN(Date.parse(parsed.data.start))) {
    return NextResponse.json({ ok: false, error: "Invalid start date" }, { status: 400 });
  }
  if (parsed.data.end && Number.isNaN(Date.parse(parsed.data.end))) {
    return NextResponse.json({ ok: false, error: "Invalid end date" }, { status: 400 });
  }
  const event = await db.calendarEvent.create({
    data: {
      userId: session.userId,
      title: parsed.data.title,
      start: new Date(parsed.data.start),
      end: parsed.data.end ? new Date(parsed.data.end) : null,
      description: parsed.data.description ?? null,
      type: parsed.data.type,
    },
  });
  return NextResponse.json({ ok: true, data: event }, { status: 201 });
}
