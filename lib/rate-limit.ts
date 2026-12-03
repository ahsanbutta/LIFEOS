// Simple in-memory rate limiter for auth endpoints.
// Keyed by IP, max 10 attempts per 10 minutes per IP.
// Note: in-memory state does not survive restarts or scale across
// multiple server instances; use Redis/Upstash in production.

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 10;

type Entry = { count: number; resetAt: number };

const store = new Map<string, Entry>();

export function rateLimit(key: string): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    const resetAt = now + WINDOW_MS;
    store.set(key, { count: 1, resetAt });
    return { ok: true, remaining: MAX_ATTEMPTS - 1, resetAt };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { ok: false, remaining: 0, resetAt: entry.resetAt };
  }
  entry.count += 1;
  return { ok: true, remaining: MAX_ATTEMPTS - entry.count, resetAt: entry.resetAt };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export function checkAuthRateLimit(req: Request): { ok: boolean; remaining: number; resetAt: number } {
  return rateLimit(`auth:${getClientIp(req)}`);
}
