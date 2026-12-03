# LifeOS — Deployment Guide

## Vercel deployment

1. Push the repo to GitHub (or GitLab / Bitbucket).
2. In the [Vercel dashboard](https://vercel.com/new), import the repository.
3. Framework preset: **Next.js**. Leave the build command (`npm run build`)
   and output settings as detected.
4. Add the environment variables (below) in **Project Settings →
   Environment Variables** for Production (and Preview if you want previews
   to work against a dev database).
5. Deploy. After the first successful build, run migrations against the
   production database (see below) and then redeploy or hit the app —
   migrations are not run automatically on deploy.

### Environment variables on Vercel

| Variable | Value |
| -------- | ----- |
| `DATABASE_URL` | PostgreSQL connection string (see below) |
| `SESSION_SECRET` | Long random string (≥32 chars) — generate with `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_URL` | Production app URL, e.g. `https://lifeos.example.com` |
| `OPENAI_API_KEY` | Optional — enables OpenAI replies in the assistant |
| `STRIPE_SECRET_KEY` | Optional — enables Stripe checkout |
| `STRIPE_PUBLISHABLE_KEY` | Optional — pairs with the secret key |
| `STRIPE_PRICE_PRO` | Optional — Stripe Price ID for the Pro plan |
| Email provider vars (`SMTP_*` or provider key) | Optional — enables real verification / reset emails |

Never commit real secrets; set them only in the Vercel dashboard.

## PostgreSQL setup

The app ships with SQLite for local dev. Production should use PostgreSQL.

**Option A — Neon (recommended, generous free tier)**

1. Create a project at https://neon.tech and copy the connection string.
2. Set `DATABASE_URL` to it (it looks like
   `postgresql://user:password@ep-xxx.region.aws.neon.tech/lifeos?sslmode=require`).
3. In `prisma/schema.prisma`, change `provider = "sqlite"` to
   `provider = "postgresql"`.

**Option B — Supabase**

1. Create a project at https://supabase.com, go to **Project Settings →
   Database**, and copy the connection string (use the pooled / PgBouncer
   URL on port `6543` for serverless, or the direct URL on `5432`).
2. Set `DATABASE_URL` and switch the Prisma provider as above.

**Option C — Vercel Postgres**

1. In the Vercel dashboard, **Storage → Create Database → Postgres**.
2. Connect it to the project; Vercel injects `POSTGRES_PRISMA_URL` /
   `POSTGRES_URL`. Either set `DATABASE_URL` to the pooled URL value, or
   update the code to read the Vercel-provided variable.
3. Switch the Prisma provider as above.

### Apply migrations in production

```bash
# Against the production database (DATABASE_URL set to the Postgres URL):
npx prisma migrate deploy
npm run prisma:seed   # optional — creates demo@lifeos.app / admin@lifeos.app
```

Run `migrate deploy` from your machine or CI after setting `DATABASE_URL`;
do not use `migrate dev` in production. Change the demo passwords
immediately if you seed production.

## Uploads — important

**The local uploads directory is ephemeral on Vercel.** Vercel's filesystem
is read-only at runtime except for `/tmp`, and anything written there is
discarded between invocations — uploaded files will disappear.

For production file storage, use object storage instead of the local disk:

- **Cloudflare R2** or **AWS S3** (or any S3-compatible store) for document
  uploads, storing only the object URL/key in the database.
- **Vercel Blob** (`@vercel/blob`) is the lowest-friction option if you
  stay on Vercel.

Until that is wired up, treat document uploads as dev-only. The billing
storage meter sums `Document.fileSize` for the user, so it stays accurate
once uploads are stored in object storage too.

## Post-deploy checklist

- [ ] `DATABASE_URL` points at Postgres; `npx prisma migrate deploy` has run
- [ ] Auth secret set in Vercel env vars
- [ ] Demo passwords changed (or demo accounts removed)
- [ ] `OPENAI_API_KEY` set if you want OpenAI replies (otherwise the
      built-in assistant is used and the UI says so)
- [ ] Stripe keys + `STRIPE_PRICE_PRO` set if you want live checkout
      (otherwise checkout honestly reports "not configured")
- [ ] Email provider configured if you want real verification / reset
      emails (otherwise links are only shown in dev responses)
- [ ] Object storage configured for uploads (see above)
- [ ] Smoke test: sign in as demo user, create a task, ask the assistant
      a question, open `/billing` and `/admin` (as admin)
