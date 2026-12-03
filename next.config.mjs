/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // The seeded SQLite database must ship inside the serverless functions,
    // otherwise the Vercel runtime copy in lib/db.ts finds nothing and the
    // live app sees an empty database (demo login fails with
    // "Invalid email or password"). Next.js file tracing does not pick up
    // .db files on its own.
    outputFileTracingIncludes: {
      "/*": ["./prisma/dev.db"],
    },
  },
};

export default nextConfig;
