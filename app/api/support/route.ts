import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

const postSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("A valid email is required"),
  subject: z.string().min(1, "Subject is required").max(200),
  message: z.string().min(1, "Message is required").max(5000),
});

/** POST /api/support — create a support request.
 *  Works for logged-in users (userId attached from session) and for the
 *  logged-out contact form (name/email taken from the body). */
export async function POST(req: NextRequest) {
  const session = await getSession();

  const parsed = postSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }

  const request = await prisma.supportRequest.create({
    data: {
      userId: session?.userId ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "open",
    },
  });

  return NextResponse.json({ ok: true, data: { id: request.id, status: request.status } }, { status: 201 });
}

/** GET /api/support — list support requests. Admin only. */
export async function GET() {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Forbidden — admin only" }, { status: 403 });
  }

  const requests = await prisma.supportRequest.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userId: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ok: true, data: requests });
}
