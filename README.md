# Weekly Meal Builder

Turn your grocery budget into an entire week of dinners.

A weekly food planning system built around your budget, household, and schedule — with a sales landing page, Stripe lifetime checkout ($9.99), and a full protected web app.

## Features

- **Build My Week** — people + budget + dinners + cook time → full week plan
- **Smart Overlap** — maximize shared ingredients across meals
- **Make It Cheaper / Make It Faster** — one-click plan optimization
- **Grocery Shopping Mode** — checklist, cart estimate, store picker
- **Pantry First** — use what you already have
- **Leftover Engine + Rescue** — plan leftovers and rescue takeout nights
- **Prep Schedule + Prep Map**
- **Recipe Vault** (~80 simple meals), Favorites, Templates, Emergency dinners, History, Week Score

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite
- Stripe Checkout (one-time $9.99 lifetime access)
- Jose signed HTTP-only cookie for access control

## Quick start

```bash
cd weekly-meal-builder
npm install
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Try the app without Stripe keys

If `STRIPE_SECRET_KEY` still contains `REPLACE_ME`, the **Get Lifetime Access** button falls back to a local demo unlock so you can explore the full app immediately.

## Environment variables

Copy `.env` and fill in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite path, default `file:./dev.db` |
| `NEXT_PUBLIC_APP_URL` | Public URL (e.g. `http://localhost:3000` or your production domain) |
| `ACCESS_SECRET` | Long random string used to sign access cookies |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_live_...` for production, `sk_test_...` for testing) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret from Stripe Dashboard |

## Go live with Stripe

1. Activate your Stripe account and get **live** keys.
2. Put them in `.env` / your host env:
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `ACCESS_SECRET=<long random secret>`
   - `NEXT_PUBLIC_APP_URL=https://your-domain.com`
3. In Stripe Dashboard → Developers → Webhooks, add endpoint:
   - URL: `https://your-domain.com/api/webhook`
   - Event: `checkout.session.completed`
   - Copy the signing secret into `STRIPE_WEBHOOK_SECRET`
4. Deploy (Vercel recommended). Ensure the SQLite path is writable, or switch `DATABASE_URL` to Postgres for production scale.

Price is created inline at checkout (`$9.99` USD) — no need to create a Product in the Stripe Dashboard first.

### Local webhook testing (optional)

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

Use the printed `whsec_...` as `STRIPE_WEBHOOK_SECRET`. Test card: `4242 4242 4242 4242`.

## Restore access

Buyers can reopen the app anytime at `/restore` using the email from checkout.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Sync Prisma schema to SQLite |
| `npm run db:seed` | Seed (recipes are static in code) |

## Project layout

```
src/app/page.tsx          Landing page
src/app/app/*             Protected web app
src/app/api/*             Checkout, webhook, week APIs
src/lib/engine.ts         Smart Overlap + week builder
src/lib/recipes.ts        ~80 recipes
prisma/schema.prisma      Users, purchases, plans, pantry, favorites, history
```
