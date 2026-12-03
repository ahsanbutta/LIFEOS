import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession, verifyPassword, hashPassword } from "@/lib/auth";

const patchSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(100).optional(),
    currentPassword: z.string().min(1).optional(),
    newPassword: z.string().min(8, "New password must be at least 8 characters").optional(),
  })
  .refine((d) => !(d.newPassword && !d.currentPassword), {
    message: "Current password is required to change your password",
    path: ["currentPassword"],
  });

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  }
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true, plan: true, emailVerified: true, createdAt: true },
  });
  if (!user) {
    return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { user } });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, currentPassword, newPassword } = parsed.data;

  if (newPassword) {
    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user) {
      return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
    }
    const valid = await verifyPassword(currentPassword!, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ ok: false, error: "Current password is incorrect" }, { status: 400 });
    }
    await prisma.user.update({
      where: { id: session.userId },
      data: {
        ...(name !== undefined ? { name } : {}),
        passwordHash: await hashPassword(newPassword),
      },
    });
  } else if (name !== undefined) {
    await prisma.user.update({ where: { id: session.userId }, data: { name } });
  } else {
    return NextResponse.json({ ok: false, error: "Nothing to update" }, { status: 400 });
  }

  const updated = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true, plan: true, emailVerified: true, createdAt: true },
  });
  return NextResponse.json({ ok: true, data: { user: updated } });
}
