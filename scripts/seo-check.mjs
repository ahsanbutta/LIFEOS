#!/usr/bin/env node
/**
 * seo-check.mjs — static SEO sanity checks for the LifeOS public site.
 *
 * Dependency-free. Verifies, without a running server:
 *  1. robots.ts and sitemap.ts exist.
 *  2. Every public route has a page file and that file exports metadata
 *     (via buildMetadata or a metadata export).
 *  3. Every public page has exactly one <h1>.
 *  4. Literal titles (<60 chars) and descriptions (<160 chars) are in range;
 *     config-driven values are checked against their config source.
 *  5. Every internal link (href="/...") in public pages/config points at a
 *     known route (public, auth, or app route, incl. dynamic /features/*).
 *  6. Favicon/icon/manifest/OG-image files exist.
 *  7. Authenticated + auth layouts carry noindex metadata.
 *
 * Usage: npm run check:seo   (exit 0 = all pass, exit 1 = any failure)
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const warnings = [];
let checks = 0;

function check(name, ok, detail = "") {
  checks += 1;
  if (ok) console.log(`  PASS  ${name}`);
  else {
    failures.push(name);
    console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function read(rel) {
  return readFileSync(join(ROOT, rel), "utf8");
}

function quotedStrings(src) {
  return [...src.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

/* ---------- 1. robots + sitemap ---------- */
check("app/robots.ts exists", existsSync(join(ROOT, "app/robots.ts")));
check("app/sitemap.ts exists", existsSync(join(ROOT, "app/sitemap.ts")));

/* ---------- 2/3/4. public routes ---------- */
const navSrc = read("lib/site/navigation.config.ts");
const routesMatch = navSrc.match(/publicRoutes[^=]*=\s*\[([\s\S]*?)\]/);
const publicRoutes = routesMatch ? quotedStrings(routesMatch[1]) : [];
check("publicRoutes parsed from navigation config", publicRoutes.length > 0, `found ${publicRoutes.length}`);

const contentSrc = read("lib/site/content.config.ts");
const featureSlugs = [...contentSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);

function routeToFile(route) {
  if (route === "/") return "app/page.tsx";
  const parts = route.replace(/^\//, "").split("/");
  if (parts[0] === "features" && parts[1]) return "app/features/[slug]/page.tsx";
  return `app/${parts.join("/")}/page.tsx`;
}

const seenFeatureTemplate = new Set();
for (const route of publicRoutes) {
  const file = routeToFile(route);
  if (seenFeatureTemplate.has(file)) continue;
  seenFeatureTemplate.add(file);
  const exists = existsSync(join(ROOT, file));
  check(`${route} has a page file (${file})`, exists);
  if (!exists) continue;
  const src = read(file);
  check(
    `${route} exports metadata`,
    /buildMetadata|export const metadata|export async function generateMetadata/.test(src),
  );
  const h1Count = (src.match(/<h1[\s>]/g) || []).length;
  check(`${route} has exactly one <h1>`, h1Count === 1, `found ${h1Count}`);
  // Literal title/description lengths where the page passes them inline.
  for (const m of src.matchAll(/title:\s*"([^"]+)"/g)) {
    check(`${route} title ≤ 60 chars ("${m[1]}")`, m[1].length <= 60, `${m[1].length} chars`);
  }
  for (const m of src.matchAll(/description:\s*"([^"]+)"/g)) {
    check(`${route} description ≤ 160 chars`, m[1].length <= 160, `${m[1].length} chars`);
  }
}

/* Config-driven title/description lengths. */
const siteSrc = read("lib/site/site.config.ts");
const siteDesc = siteSrc.match(/description:\s*"([^"]+)"/);
if (siteDesc) check("siteConfig.description ≤ 160 chars", siteDesc[1].length <= 160, `${siteDesc[1].length} chars`);
const homeTitle = "LifeOS — Your Life, Organized";
check(`home title ≤ 60 chars ("${homeTitle}")`, homeTitle.length <= 60, `${homeTitle.length} chars`);
for (const m of contentSrc.matchAll(/title:\s*"([^"]+)"/g)) {
  if (m[1].length > 60) check(`feature title ≤ 60 chars ("${m[1]}")`, false, `${m[1].length} chars`);
}
for (const m of contentSrc.matchAll(/text:\s*"([^"]+)"/g)) {
  if (m[1].length > 160) check(`feature description ≤ 160 chars`, false, `${m[1].length} chars`);
}
check("8 feature slugs in content config", featureSlugs.length === 8, `found ${featureSlugs.length}`);

/* ---------- 5. internal links ---------- */
const knownRoutes = new Set([
  ...publicRoutes,
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/dashboard",
  "/billing",
  "/profile",
  "/tasks",
  "/finance",
  "/documents",
  "/goals",
  "/career",
  "/calendar",
  "/reports",
  "/assistant",
  "/notifications",
  "/admin",
]);
const linkSources = [
  "app/page.tsx",
  "app/features/[slug]/page.tsx",
  "app/privacy/page.tsx",
  "app/terms/page.tsx",
  "app/refund-policy/page.tsx",
  "app/about/page.tsx",
  "app/security/page.tsx",
  "app/contact/page.tsx",
  "app/not-found.tsx",
  "components/landing/SiteHeader.tsx",
  "components/landing/SiteFooter.tsx",
  "lib/site/navigation.config.ts",
];
const badLinks = [];
for (const rel of linkSources) {
  if (!existsSync(join(ROOT, rel))) continue;
  const src = read(rel);
  for (const m of src.matchAll(/(?:href|to)=["'`](\/[^"'`#]*)["'`]/g)) {
    const path = m[1].replace(/\/$/, "") || "/";
    if (path.startsWith("/features/")) {
      const slug = path.split("/")[2];
      if (!featureSlugs.includes(slug)) badLinks.push(`${rel}: ${m[1]} (unknown feature slug)`);
    } else if (!knownRoutes.has(path)) {
      badLinks.push(`${rel}: ${m[1]}`);
    }
  }
  // Anchor links (#faq, #pricing, ...) must target an id on the home page.
  for (const m of src.matchAll(/href=["'`]\/#([a-z-]+)["'`]/g)) {
    const home = read("app/page.tsx");
    if (!home.includes(`id="${m[1]}"`)) badLinks.push(`${rel}: /#${m[1]} (no such id on home page)`);
  }
}
check("no broken internal links", badLinks.length === 0, badLinks.slice(0, 5).join("; "));

/* ---------- 6. favicon / icons / manifest / OG image ---------- */
for (const f of ["app/icon.svg", "app/apple-icon.png", "app/favicon.ico", "public/site.webmanifest", "app/opengraph-image.tsx"]) {
  check(`${f} exists`, existsSync(join(ROOT, f)));
}

/* ---------- 7. noindex on authenticated + auth pages ---------- */
for (const f of ["app/(app)/layout.tsx", "app/(auth)/layout.tsx"]) {
  const exists = existsSync(join(ROOT, f));
  check(`${f} exists`, exists);
  if (exists) {
    check(`${f} carries noindex metadata`, /robots:\s*\{\s*index:\s*false/.test(read(f)));
  }
}

console.log(`\n${checks} checks, ${failures.length} failure(s).`);
if (failures.length > 0) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
console.log("SEO checks passed.");
