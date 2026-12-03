import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    data: {
      user: {
        id: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
        plan: session.plan,
      },
    },
  });
}
