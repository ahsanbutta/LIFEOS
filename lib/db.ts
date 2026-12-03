import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Vercel preview: the runtime filesystem is read-only except /tmp, so
// SQLite cannot write to the bundled prisma/dev.db. On Vercel, copy the
// seeded database to /tmp on first use and point Prisma at the copy.
// Local dev is unchanged (DATABASE_URL=file:./dev.db).
// NOTE: /tmp does not persist across cold starts — preview data (e.g. a
// task created in the demo) may reset. Production must use PostgreSQL.
function resolveVercelDatasourceUrl(): string | undefined {
  if (!process.env.VERCEL) return undefined;
  const tmpDb = "/tmp/lifeos.db";
  try {
    if (!fs.existsSync(tmpDb)) {
      const candidates = [
        path.join(process.cwd(), "prisma", "dev.db"),
        path.join(process.cwd(), "public", "seed.db"),
      ];
      const source = candidates.find((c) => fs.existsSync(c));
      if (source) fs.copyFileSync(source, tmpDb);
    }
    if (fs.existsSync(tmpDb)) return `file:${tmpDb}`;
  } catch {
    // Fall through to the DATABASE_URL env var (will error honestly if unset).
  }
  return undefined;
}

const vercelUrl = resolveVercelDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(vercelUrl ? { datasources: { db: { url: vercelUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
