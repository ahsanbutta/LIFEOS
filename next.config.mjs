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
  async headers() {
    // Security headers for every route. The CSP keeps 'unsafe-inline' for
    // scripts/styles because Next.js needs inline scripts/styles to hydrate;
    // it still blocks framing, plug-ins, and off-origin form posts.
    // (JSON-LD <script type="application/ld+json"> blocks are data, not
    // executable code, so the CSP does not block them.)
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
      { key: "X-Frame-Options", value: "DENY" },
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: https:",
          "font-src 'self'",
          "connect-src 'self'",
          "frame-ancestors 'none'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      },
    ];
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
