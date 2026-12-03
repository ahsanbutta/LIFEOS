import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Lightweight JWT-only check — no DB call, no Prisma/bcrypt imports here
// (middleware runs on the Edge runtime, so it must stay self-contained).
const SESSION_COOKIE = "lifeos-session";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tasks",
  "/finance",
  "/documents",
  "/goals",
  "/career",
  "/calendar",
  "/reports",
  "/notifications",
  "/assistant",
  "/billing",
  "/profile",
  "/admin",
];

async function hasValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return typeof payload.userId === "string" && payload.userId.length > 0;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const valid = await hasValidSession(token);
  if (!valid) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/tasks/:path*",
    "/finance/:path*",
    "/documents/:path*",
    "/goals/:path*",
    "/career/:path*",
    "/calendar/:path*",
    "/reports/:path*",
    "/notifications/:path*",
    "/assistant/:path*",
    "/billing/:path*",
    "/profile/:path*",
    "/admin/:path*",
  ],
};
