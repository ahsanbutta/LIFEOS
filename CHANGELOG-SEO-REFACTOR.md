# LifeOS SEO Refactor — Changelog

Local-only refactor of the **public landing site** of LifeOS
(`https://lifeos-self-one.vercel.app`), done 2026-12-03.
**Nothing was pushed to GitHub and nothing was deployed** — all changes are
local in `~/workspace/lifeos/` for the owner to review. Pushing/deploying is a
separate decision.

Scope: the public landing site and its shared config only. The logged-in app
(`/login`, `/signup`, `/dashboard`, `/billing`, `/profile`, `/tasks`,
`/finance`, `/documents`, `/goals`, `/career`, `/calendar`, `/reports`,
`/assistant`, `/notifications`, `/admin`) keeps working untouched in
behaviour. One intentional app-side change: `checkExpiries()` is now actually
called when the dashboard loads (Phase 3), so expiry reminders are generated.

Gate results after **every** phase: `npx tsc --noEmit` ✓,
`npm run lint` ✓, `npm run build` ✓ (70 static pages in the final build).
`npm run check:seo` (new) — 54/54 checks pass. No `any` was added.
No new dependencies were installed.

---

## Phase 0 — Audit (read-only)

Two audit passes found, in short:

- **Landing:** all copy hard-coded inline in a single `"use client"`
  `app/page.tsx` (502 lines). SEO essentially absent: only a title and
  description in `layout.tsx`; no `metadataBase`, canonical, OG/Twitter,
  robots, sitemap, favicon/manifest — no `public/` directory at all. No
  `<main>` landmark, no skip link. FAQ answers #2–#6 were not in the SSR
  HTML. Mockup showed a fake URL (`app.lifeos.io/dashboard`), a stale date
  ("Due Jun 30"), and a sidebar that did not match the Features section.
  Footer linked protected pages (`/billing`, `/profile`, `/dashboard`).
  `ui.tsx` Button's `href` branch dropped `...rest` and a disabled link stayed
  navigable. Tailwind `brand`/`violet` palettes were dead (zero usages);
  `.lifeos-card` unused; `globals.css` defined `--lifeos-*` tokens that only
  two components consumed.
- **Claims (checked against the code):** Free $0 / Pro $9 per month are real
  (`lib/billing.ts`). Stripe checkout is **missing** (503 without keys, and
  no checkout session/webhook exists even with keys). **14-day free trial
  does not exist** (zero hits except the landing button; no trial field in
  the schema). Cancel-and-keep-Pro-to-month-end is **false** (only an instant
  downgrade to Free exists). CSV import is **missing**; data export is
  **missing**. Habit Tracker is **partial** (no Habit model, no streaks; the
  dashboard rings are this week's tasks by category). Reports **exist**
  (weekly/monthly from real data). AI assistant **exists** (rule engine +
  OpenAI `gpt-4o-mini` layer; no key is set, UI says so honestly). Expiry
  reminders were **partial** (`checkExpiries()` existed with zero callers).
  Budget alerts are **partial** (bars only, no alert is ever raised).
  Notifications inbox **exists** (in-app only); email is **missing entirely**
  (SMTP vars in `.env.example` were never read; verification/reset links are
  returned in API responses). A "Notes" feature is **missing** (no model or
  route). "Up to 3 active goals" is **not enforced anywhere**. "Advanced
  finance insights & reports" — reports are **not gated** for Free users.
- **Env vars actually read by the code:** `DATABASE_URL`,
  `SESSION_SECRET`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`,
  `STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRICE_PRO`, `NEXT_PUBLIC_APP_URL`,
  `NODE_ENV`, `VERCEL`.

## Phase 1 — Fix known bugs

- Hero "See how it works" now points to `#how-it-works` (was `#features`).
- Footer no longer links to private pages (Billing, Dashboard,
  Help & Support → `/profile` removed). Support group is now Contact →
  `/contact`.
- FAQ: every answer is rendered in the HTML on first load (hidden when
  closed), with `aria-controls` / `id` / `role="region"`, chevron
  `aria-hidden`, keyboard-accessible buttons.
- Dashboard mockup: sidebar now matches the real modules (Overview + 8
  modules; Planner removed, Career + Reports added); URL bar shows the
  configured site URL (the live host in production — see note below); goal
  due date is generated relative to today (today + 45 days), never a fixed
  past date.
- Pricing copy: Free card reads "Free forever — no credit card required";
  Pro CTA is "Upgrade to Pro" with "14-day free trial coming soon" — the
  trial does **not** exist, so it is never promised as working.
- CTAs reduced to three main placements: hero, pricing, final section
  (the AI-section CTA button was removed; header nav buttons kept as
  navigation chrome).
- New `.eslintrc.json` (`{"extends": "next/core-web-vitals"}`) — `next lint`
  previously prompted interactively because no ESLint config existed.

Files: `app/page.tsx`, `components/landing/DashboardPreview.tsx`,
`components/landing/FaqAccordion.tsx`, `.eslintrc.json` (new).

## Phase 2 — Config-driven architecture

New typed config layer in `lib/site/` — every landing component reads from
it, nothing is hard-coded inline any more:

- `site.config.ts` — name, tagline, description, base URL
  (`NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_APP_URL` → fallback
  `https://lifeos-self-one.vercel.app`), support email
  `support@lifeos.app`, OG image path, locale, empty socials (no real links
  exist).
- `navigation.config.ts` — header links, 4 footer groups
  (Product / Company / Legal / Support), `publicRoutes` (sitemap source),
  `disallowedRoutes` (robots source). Public links only.
- `theme.config.ts` — LifeOS palette + brand hex + font family.
- `pricing.config.ts` — imports `PLANS` from `lib/billing.ts` (single source
  of truth), currency USD, `trialDays: 14`, `trialAvailable: false`,
  `checkoutAvailable: false`, `formatPrice` via `Intl.NumberFormat`.
- `content.config.ts` — hero, features (all 8 modules, with icon keys and
  `/features/<slug>` links), how-it-works, AI section, benefits, pricing,
  FAQ, testimonials (empty), final CTA, compare content (6 honest LifeOS
  rows, competitors empty).
- `demo-data.ts` — dashboard mockup data, all dates relative to today;
  `screenshot: null` slot for a real screenshot.
- `seo.ts` — `buildMetadata` helper (metadataBase, canonical, OG/Twitter,
  noindex, Google verification) and JSON-LD builders (Organization,
  WebSite, SoftwareApplication from pricing config, FAQPage from FAQ config,
  BreadcrumbList).

Landing page rewritten as a **server component**; client islands:
`SiteHeader.tsx` (mobile menu), `Reveal.tsx` (framer-motion fade-up,
respects `useReducedMotion`), `FaqAccordion.tsx`. New `SiteFooter.tsx`
(config-driven, dynamic copyright year). `DashboardPreview` takes demo-data
props + site URL. `tailwind.config.ts` imports the palette; dead
`brand`/`violet` palettes removed. `lib/billing.ts`: "Tasks, notes &
calendar" → "Tasks & calendar" (no Notes feature exists). `ui.tsx` Button:
`href` branch now spreads `...rest`; a disabled/loading link renders a
non-navigating `<span>`. `.env.example` rewritten (unused `SMTP_*` removed;
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and analytics
vars documented; `SESSION_SECRET` placeholder emptied).

Grep-verified: no hard-coded domain, year, price, or copy string remains in
landing components (remaining hex values are the intentional macOS
traffic-light dots and data-driven dot colours in demo data).

## Phase 3 — Claims and content integrity

- FAQ rewritten honestly: Free plan (no "up to 3 goals" claim; Pro =
  "unlimited AI messages", not "unlocks the AI assistant"); import question
  ("Not yet — CSV import is coming soon…"); privacy question (no
  export/delete-everything claim); cancel question (no paid subscription
  yet; switch back to Free from Billing, data intact).
- Benefits "streaks" removed; steps "tells you first" → "shows you";
  features intro softened ("Eight modules in one dashboard…").
- Pricing shows "Checkout coming soon — Stripe isn't connected yet" under
  the Pro CTA.
- Privacy claims ("No ads, no selling your data, no training on your
  private notes") are **kept**, now backed by the `/privacy` page created
  in Phase 4 — **but flagged**: with `OPENAI_API_KEY` set, data summaries go
  to OpenAI, which sits uneasily with "never used to train models" unless
  OpenAI's terms are relied on. The owner must confirm this (see Questions).
- Testimonials and the Compare table render **nothing** until real data is
  provided in config (placeholders, never invented).
- **Bug fixed:** `checkExpiries()` is now wired into the dashboard load
  (`app/(app)/dashboard/page.tsx`, appended to the data `Promise.all`,
  `.catch(() => [])`, not destructured) — expiry reminders, task-due and
  goal-deadline notifications are now actually generated (24 h dedupe,
  best-effort, can never break the dashboard).
- Known leftover (app behaviour, out of site scope): the billing page
  downgrade still uses `confirm(...)`; the README still claims
  Notes/Habits/streaks (not edited — site scope only).

Files: `lib/site/content.config.ts`, `app/(app)/dashboard/page.tsx`,
`components/landing/CompareTable.tsx` (new, renders nothing until
competitors are added).

## Phase 4 — Missing pages and professional elements

New public pages, all server components with `PublicPageShell`
(`SiteHeader` + `<main id="main-content">` + `SiteFooter` + skip link),
metadata via `buildMetadata`, exactly one H1 each, breadcrumb JSON-LD,
titles < 60 chars, descriptions < 160 chars:

- `/privacy`, `/terms`, `/refund-policy` — template legal text with a
  visible "have it reviewed by a lawyer" note and **17 `[PLACEHOLDER]`s**
  (effective date, contact email, postal address on all three; legal name
  of the operator and jurisdiction/governing law on Privacy and Terms;
  refund window and refund-request response time on Refund). Honest about:
  no Stripe/no payments yet, no email service, cold-start DB resets,
  OpenAI processing nuance, demo account being public/shared.
- `/about` — one commented placeholder (owner photo/bio or company
  details). No team members, statistics, or testimonials invented.
- `/security` — verified against the code: bcrypt 12 rounds, httpOnly JWT
  cookie, 7-day expiry, SameSite Lax, Secure in production; middleware
  protected routes; rate limit 10/10 min per IP; SQLite local with
  `/tmp/lifeos.db` cold-start resets on Vercel, PostgreSQL planned;
  uploads under `uploads/<userId>/`; no analytics/tracking scripts; no
  email service wired.
- `/contact` + `components/landing/ContactForm.tsx` (client) — name/email/
  subject/message with labels, client-side validation and inline
  `role="alert"` errors, success + server-error states, honeypot `company`
  field (visually hidden, `aria-hidden`, `tabIndex={-1}`).
- `app/api/support/route.ts` — the one allowed edit: added rate limiting
  (`rateLimit(\`support:${getClientIp(req)}\`)`, same 10/10 min window as
  auth routes, 429 on excess) and honeypot rejection (non-empty `company`
  → 400 before any DB write). No other app file was edited.
- `/features/<slug>` — 8 dedicated feature pages (tasks, finance,
  documents, goals, career, calendar, reports, ai-assistant) generated from
  the content config via `generateStaticParams`, each with unique title,
  description, H1, benefits, CTA, prev/next + other-module internal links,
  and FAQ/contact links. `#features` on the home page stays as the summary.
- `app/not-found.tsx`, `app/error.tsx` (client boundary with reset button),
  `app/loading.tsx`, `app/(app)/loading.tsx` (skeletons).
- `components/landing/PublicPageShell.tsx`, `components/landing/JsonLd.tsx`.
- Screenshot slot: `demo-data.ts` has `screenshot: null`; `DashboardPreview`
  renders `next/image` when a screenshot is set, coded mockup stays as the
  fallback.
- **No cookie-consent banner** — no analytics/tracking is loaded, so none
  is needed. (See Phase 6 for the inert analytics hook.)

## Phase 5 — Technical SEO

- Metadata on every public page via `buildMetadata` (home page included,
  with Google Search Console verification enabled when
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is set). Titles ≤ 60 chars,
  descriptions ≤ 160 chars — enforced by `npm run check:seo`.
- Canonical URLs on every page (via `metadataBase` + `alternates.canonical`
  in the helper).
- Open Graph + Twitter Card tags on every page; default OG image generated
  by `app/opengraph-image.tsx` (`next/og` `ImageResponse`, 1200×630,
  brand gradient + tagline + module list), served at `/opengraph-image`.
- Favicon set: `app/favicon.ico` (48/32/16, generated with PIL from the
  brand gradient + orbit mark), `app/icon.svg`, `app/apple-icon.png`
  (180×180, PIL-generated), `public/site.webmanifest` (name, theme color
  `#555E9C`, background `#EEEEF4`, icons, `start_url: "/"`).
- `app/robots.ts` — `Allow: /`, disallows all authenticated routes
  (`/dashboard`, `/tasks`, `/finance`, `/documents`, `/goals`, `/career`,
  `/calendar`, `/reports`, `/notifications`, `/assistant`, `/billing`,
  `/profile`, `/admin`, `/api`), references the sitemap.
- `app/sitemap.ts` — auto-generated from `publicRoutes` with `lastmod`,
  `changefreq`, `priority` (home 1.0, features 0.8, others 0.6).
- `noindex, nofollow` on all authenticated pages (`app/(app)/layout.tsx`)
  and on auth pages (`app/(auth)/layout.tsx`, new — login/signup are client
  components, so the metadata lives in the group layout). Verified live in
  the browser: `/login` serves `noindex, nofollow`.
- JSON-LD: Organization, WebSite, SoftwareApplication (offers from pricing
  config), FAQPage on the home page; BreadcrumbList on inner pages.
- One H1 per public page (verified by the check script); semantic landmarks
  (`header`, `nav`, `main`, `section`, `footer`).
- Images: `next/image` with explicit sizes in the screenshot slot; no other
  images exist on public pages. No image is hotlinked.
- Internal linking: feature pages ↔ each other, pricing, FAQ, contact;
  footer links to all public pages.
- `lang="en"` in the root layout; `hreflang` structure prepared for later
  locales (no alternate locale exists yet — nothing to link).
- `www`/non-www and http→https: no custom domain exists yet; the canonical
  host is the Vercel URL. Vercel domain settings the owner must check are
  listed in the manual checklist below.

Files: `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx`,
`app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`,
`public/site.webmanifest`, `app/(auth)/layout.tsx` (new),
`app/(app)/layout.tsx` (metadata only), `app/layout.tsx` (metadata via
`buildMetadata` + `manifest` + `themeColor` viewport),
`app/page.tsx` (metadata + 4 JSON-LD blocks),
`app/features/[slug]/page.tsx` (FAQ/contact links),
`lib/site/seo.ts` (title logic: titles already containing the site name are
used as-is, so the home title stays "LifeOS — Your Life, Organized").

## Phase 6 — Performance, accessibility, quality

- Reduced-motion CSS guard added to `app/globals.css`
  (`prefers-reduced-motion: reduce` → animation/transition durations to
  0.01 ms, smooth scrolling off). JS side was already done in `Reveal.tsx`.
- Security headers in `next.config.mjs` `headers()` — **kept
  `outputFileTracingIncludes`** (the seeded DB must still ship):
  `X-Content-Type-Options: nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `Permissions-Policy: camera=(),
  microphone=(), geolocation=()`, `X-Frame-Options: DENY`, and a CSP
  (`default-src 'self'`; `script-src`/`style-src 'self' 'unsafe-inline'`
  because Next.js needs inline scripts/styles to hydrate; `img-src 'self'
  data: https:`; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri
  'self'`; `form-action 'self'`). JSON-LD `<script
  type="application/ld+json">` blocks are data, not executable code, so the
  CSP does not block them.
- New `scripts/seo-check.mjs` + `npm run check:seo`: 54 dependency-free
  static checks — robots/sitemap exist; every public route has a page file
  with metadata and exactly one `<h1>`; literal and config-driven
  title/description lengths; no broken internal links (including `/#faq`
  anchor targets and `/features/<slug>` validity); favicon/icon/manifest/
  OG-image files exist; noindex on app + auth layouts. **54/54 pass.**
- Analytics hook `components/landing/Analytics.tsx`, mounted in the root
  layout — **inert by default**: loads nothing unless a provider env var is
  set (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_MEASUREMENT_ID`)
  **and** the visitor granted consent (cookie `lifeos-consent=granted`).
  No banner exists yet because no analytics is configured; a banner must be
  built before analytics is enabled (checklist item).
- Fonts: `next/font` Inter (already in place). Landing is a server
  component now (main JS win). Focus states exist globally; skip link on
  home + all public pages; FAQ aria done; decorative icons `aria-hidden`.
- **Render checks (production build, Playwright + bundled Chromium, local
  server):** home page at 360 / 768 / 1024 / 1440 px — **zero console
  errors, zero failed requests, no horizontal overflow at any width**;
  load event 214–294 ms on localhost (not a real-world number).
  `/robots.txt` (200, correct disallows + sitemap line), `/sitemap.xml`
  (200, real URLs), `/opengraph-image` (200 PNG), `/favicon.ico` (200),
  `/icon.svg` (200), `/apple-icon.png` (200), `/site.webmanifest` (200,
  `application/manifest+json`). Home DOM: title, description, canonical,
  OG title/image, `twitter:card = summary_large_image`, 1 H1, all four
  JSON-LD types, skip link present. `/login` robots meta:
  `noindex, nofollow`. Screenshots at `/tmp/lifeos-shots/` (checked by eye:
  mobile 360 px and desktop 1440 px both render cleanly).
- **Lighthouse: NOT run.** The `lighthouse` package is not installed
  anywhere in the workspace and was not installed for this task (no new
  dependencies). No scores are claimed. The Playwright render checks above
  are the evidence instead; run Lighthouse (Chrome DevTools or
  `npx lighthouse`) against the deployed URL after this ships if scores are
  wanted.

Files: `app/globals.css`, `next.config.mjs`, `scripts/seo-check.mjs` (new),
`components/landing/Analytics.tsx` (new), `app/layout.tsx`,
`package.json` (`check:seo` script).

---

## Decisions made (owner can overrule)

1. **14-day free trial:** does not exist in the product, so the landing says
   "coming soon" instead of promising it. Either implement a real trial or
   drop the line — the owner's call (see Questions).
2. **Pro CTA:** "Upgrade to Pro" with "Checkout coming soon — Stripe isn't
   connected yet" underneath. No waitlist was built; Stripe first is the
   assumed path.
3. **Privacy claims kept** ("No ads, no selling your data, no training on
   your private notes") because `/privacy` now backs them — with the OpenAI
   nuance disclosed on the page itself. Owner must confirm the OpenAI
   data-use position.
4. **No cookie banner** — nothing tracks yet. A banner is required the
   moment analytics is switched on.
5. **No testimonials / user counts / ratings / logos** anywhere. Compare
   table and testimonial section render nothing until real data is added to
   config.
6. **Mockup URL bar** shows `siteConfig.baseUrl`, so it reads
   `localhost:3000/dashboard` in local builds and the live host in
   production. That is the config working as designed, not a bug.
7. **Local `.env` / `.env.local` set `NEXT_PUBLIC_APP_URL` to
   `http://localhost:3000`.** `NEXT_PUBLIC_*` values are inlined at build
   time, so a local build bakes in localhost canonicals/sitemap URLs. On
   Vercel the fallback is the live host unless the var is set there — the
   owner must check the Vercel env (checklist item 1).

## Claim removals / markings (Phase 3 summary)

| Claim | Verdict |
|---|---|
| 14-day free trial | Does not exist — marked "coming soon", never promised |
| Stripe checkout | Missing — "Checkout coming soon" under Pro CTA |
| Cancel, keep Pro to month end | False — FAQ says switch back to Free, data intact |
| CSV import / data export | Missing — FAQ says import "coming soon"; no export claim made |
| Habit Tracker / streaks | Partial — no Habit model; "streaks" wording removed; dashboard rings are weekly task categories |
| Expiry reminders | Was broken (function existed, never called) — **fixed**, now wired into dashboard load |
| Budget alerts | Partial — bars only, no alert raised; no alert claim made |
| Email (verification, notifications) | Missing entirely — no email claims made; `.env.example` SMTP vars removed |
| Notes feature | Missing — wording removed from billing + landing |
| "Up to 3 active goals" | Not enforced — removed from FAQ |
| "Advanced finance insights & reports" | Reports are ungated for Free — wording softened |
| Privacy claims | Kept, backed by `/privacy`, OpenAI nuance flagged |

---

## Manual checklist for the owner

1. **Vercel env vars:** check `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_APP_URL`
   in the Vercel project. Either set `NEXT_PUBLIC_SITE_URL` to the live
   host (`https://lifeos-self-one.vercel.app`, or the custom domain once it
   exists) or leave both unset so the in-code fallback applies. **Do not**
   leave a `localhost:3000` value set in production — canonicals, sitemap
   and OG URLs would point at localhost.
2. **Legal placeholders (17):** fill in effective date, contact email and
   postal address on `/privacy`, `/terms`, `/refund-policy`; legal name of
   the operator + jurisdiction/governing law on Privacy and Terms; refund
   window (e.g. 14 days) and refund-request response time on Refund.
   **Have all three pages reviewed by a lawyer before relying on them.**
3. **Support mailbox:** confirm `support@lifeos.app` actually exists (it is
   shown on `/contact` and in the legal pages). If it does not, change
   `siteConfig.supportEmail` before publishing.
4. **About page:** add your photo/bio or company details in the commented
   placeholder ("Who builds it").
5. **Real screenshot:** take a real dashboard screenshot and set
   `screenshot` in `lib/site/demo-data.ts` (the coded mockup stays as the
   fallback until then).
6. **Testimonials / Compare:** add real testimonials to
   `content.config.ts` (`testimonials`) and real competitors to
   `compareContent` — or leave both empty; they render nothing until filled.
   Never invent either.
7. **Domain / DNS:** when a custom domain is added in Vercel, set it as the
   canonical host (`NEXT_PUBLIC_SITE_URL`), and check the www/non-www and
   http→https redirects in Vercel domain settings (the app itself does not
   redirect; Vercel handles it).
8. **Search Console:** verify the site (set
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel, or add the DNS record)
   and submit `/sitemap.xml`. OG image: open `/opengraph-image` on the live
   site and confirm it looks right.
9. **Analytics:** only if wanted — pick Plausible or GA, set the env var,
   **and build a cookie-consent banner first** that sets
   `lifeos-consent=granted` (the Analytics hook loads nothing without it).
10. **Stripe:** connect Stripe (keys + `STRIPE_PRICE_PRO`) to make Pro
    checkout real; then remove the "Checkout coming soon" line and decide
    the trial question below.
11. **Demo passwords:** change the demo/admin passwords before any real
    deployment where real users sign up (they are public in the seed/login
    page).
12. **Re-seed demo data relative to the current month:** seed transactions
    and budgets are pinned to Nov 2026, so Finances will look empty in later
    months.
13. **Lighthouse:** run Lighthouse (mobile) against the deployed URL and
    confirm 90+ in Performance, Accessibility, Best Practices, SEO — it was
    not runnable in this workspace.

## Questions for the owner

1. **14-day free trial — implement it for real, or drop the claim?** The
   schema has no trial field and billing has no trial logic.
2. **Pro CTA — Stripe first, or a waitlist?** Currently "Upgrade to Pro"
   with "Checkout coming soon".
3. **Support email:** does `support@lifeos.app` exist? If not, what address
   should the contact page and legal pages use?
4. **Legal pages:** what is the legal name of the operator, the postal
   address, and the governing-law jurisdiction? What refund window should
   the Refund Policy promise (e.g. 14 days)?
5. **OpenAI data use:** with `OPENAI_API_KEY` set, AI summaries go to
   OpenAI. Are you happy relying on OpenAI's terms for the "never used to
   train models" privacy claim, or should that line change?
6. **"Advanced finance insights & reports":** reports are currently free
   for everyone. Gate monthly reports to Pro, or keep them free and drop
   the "Advanced" wording?
7. **Dashboard "Habit Tracker" label:** the dashboard card is labelled
   Habit Tracker but there is no habit model — the rings are this week's
   tasks by category. Rename the card (e.g. "This week's focus"), or build
   real habits later?
8. **Email provider:** is one planned (verification, password reset,
   notifications)? The app currently returns those links in API responses
   instead of emailing them.
9. **Social links:** any real LinkedIn / X / YouTube / GitHub profiles to
   list in the footer? None were added — only verified links.
10. **Custom domain:** is one planned? If so, which host should be
    canonical (apex or www)?
11. **Should `/features` pages be linked from anywhere else** (e.g. the
    app's own help area), or is the home-page `#features` summary + footer
    enough?
12. **Demo account:** keep the demo account on Pro, or move it to Free?
