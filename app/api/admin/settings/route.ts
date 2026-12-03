import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function requireAdmin() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Forbidden — admin only" }, { status: 403 });
  }
  return null;
}

/** GET /api/admin/settings — all platform settings as key-values. Admin only. */
export async function GET() {
  const error = await requireAdmin();
  if (error) return error;

  const rows = await prisma.platformSetting.findMany({ orderBy: { key: "asc" } });
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;

  return NextResponse.json({ ok: true, data: settings });
}

const postSchema = z
  .object({
    key: z.string().min(1).optional(),
    value: z.string().optional(),
    settings: z.record(z.string()).optional(),
  })
  .refine((d) => (d.key && d.value !== undefined) || d.settings, {
    message: "Provide { key, value } or { settings: { key: value } }",
  });

/** POST /api/admin/settings — upsert one setting or a batch. Admin only. */
export async function POST(req: NextRequest) {
  const error = await requireAdmin();
  if (error) return error;

  const parsed = postSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }

  const entries: [string, string][] = parsed.data.settings
    ? Object.entries(parsed.data.settings)
    : [[parsed.data.key as string, parsed.data.value as string]];

  for (const [key, value] of entries) {
    await prisma.platformSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const settings: Record<string, string> = {};
  for (const [key, value] of entries) settings[key] = value;

  return NextResponse.json({ ok: true, data: settings });
}
