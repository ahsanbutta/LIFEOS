# LifeOS — Your Life, Organized

LifeOS is a personal life-management app: tasks, notes, calendar, habits,
goals, finance tracking, and documents — with an AI assistant that answers
from your real data, plus Free/Pro billing and an admin dashboard.

## Features

- **Tasks** — create, prioritize, and track tasks with due dates
- **Notes** — quick capture, searchable
- **Calendar** — events and schedule views
- **Habits** — daily habit tracking with streaks
- **Goals** — savings/life goals with deadlines and progress
- **Finance** — income/expense tracking, budgets, category breakdowns
- **Documents** — upload and track documents, including expiry reminders
- **AI Assistant** — chat that answers from your real data ("what do I have
  due today?", "what did I spend on groceries?", "suggest tasks"), proposes
  actions (e.g. create a task) only with your confirmation, and uses OpenAI
  when configured — otherwise a built-in rule-based engine
- **Billing** — Free vs Pro plans, usage meters, Stripe checkout (when keys
  are configured)
- **Admin** — platform stats, user management (role/plan, delete), platform
  settings, support-request inbox
- **Support** — contact form for logged-in and logged-out users

## Tech Stack

- Next.js 14 (App Router), React, TypeScript (strict)
- Tailwind CSS, lucide-react
- Prisma ORM (SQLite by default, PostgreSQL in production)
- zod for API validation
- OpenAI chat completions via plain `fetch` (optional, `gpt-4o-mini`)
- Stripe Checkout (optional — see below)

## Setup

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

Open http://localhost:3000.

## Demo logins

Seeded by `npm run prisma:seed`:

| Role  | Email            | Password  |
| ----- | ---------------- | --------- |
| User  | demo@lifeos.app  | Demo1234! |
| Admin | admin@lifeos.app | Admin1234!|

Change these passwords before any real deployment.

## Environment variables

| Variable | Required | Notes |
| -------- | -------- | ----- |
| `DATABASE_URL` | Yes | SQLite file by default (`file:./dev.db`); PostgreSQL URL in production |
| `SESSION_SECRET` | Yes | Session JWT signing secret (≥32 chars) — generate a long random value |
| `NEXT_PUBLIC_APP_URL` | Yes | App base URL, e.g. `http://localhost:3000` |
| `OPENAI_API_KEY` | No | Without it the assistant uses the built-in rule engine and the UI says so |
| `STRIPE_SECRET_KEY` | No | Without it checkout returns "Stripe not configured" — no payment is faked |
| `STRIPE_PUBLISHABLE_KEY` | No | Pairs with `STRIPE_SECRET_KEY` |
| `STRIPE_PRICE_PRO` | No | Stripe Price ID for the Pro plan; checkout stays honestly unwired until set |
| Email provider (`SMTP_*` / provider key) | No | See note below |

**What needs real config:** `OPENAI_API_KEY` (AI replies), Stripe keys
(checkout), and an email provider (verification / password-reset delivery).
Without them the app still runs fully in dev: the assistant falls back to
its rule engine, checkout reports that Stripe is not configured, and
**email verification / password-reset links are shown in dev responses**
instead of being emailed — check the API response / server logs for the link.

## Scripts

| Script | Purpose |
| ------ | ------- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Lint |
| `npm run prisma:seed` | Seed demo user + admin (see demo logins above) |
| `npx prisma migrate dev` | Apply migrations in dev |
| `npx prisma migrate deploy` | Apply migrations in production |
| `npx prisma studio` | Browse the database |

## Project structure

```
app/
  (app)/            # authed app pages: dashboard, tasks, notes, calendar,
                    # habits, goals, finance, documents, assistant, billing, admin
  (auth)/           # sign-in / sign-up / reset pages
  api/              # route handlers (tasks, notes, ..., ai/chat, billing,
                    # admin/*, support, activity)
lib/
  db.ts             # Prisma client
  auth.ts           # session helpers (getSession)
  ai.ts             # AI engine: analyzeUserData, ruleBasedReply, openAIReply,
                    # generateRecommendations
  billing.ts        # PLANS, getPlan, canUseAI, STRIPE_CONFIGURED
prisma/
  schema.prisma     # data model
  seed.ts           # demo data
```

API shape everywhere: `{ ok: true, data }` on success,
`{ ok: false, error }` on failure.

## Notes

- **AI limits:** Free-plan users get 10 AI messages/day (counted from
  persisted `Activity` rows with action `ai_chat`); Pro is unlimited.
  The assistant never executes a write action (e.g. creating a task)
  without the user confirming it in the chat.
- **Storage metering:** document storage usage is the real sum of
  `Document.fileSize` (bytes → MB) for the user.
- **SQLite → PostgreSQL:** change `provider` in `prisma/schema.prisma`
  from `sqlite` to `postgresql`, set `DATABASE_URL` to your Postgres
  connection string, then run `npx prisma migrate deploy`. See
  `DEPLOYMENT.md`.
- **Uploads on Vercel:** the local uploads directory is ephemeral on
  Vercel — use S3/R2 in production (see `DEPLOYMENT.md`).
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md).
