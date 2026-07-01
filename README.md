# CyberDefend Africa Academy

A production-ready cybersecurity training platform: a public marketing site, a 25-item student dashboard, and a 16-item admin dashboard, built on Next.js and Supabase.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4
- **UI:** shadcn/ui (Radix primitives), Lucide icons, Framer Motion
- **Backend:** Supabase (Postgres, Auth, Storage, Realtime) with Row Level Security as the primary authorization model
- **Forms:** React Hook Form + Zod
- **Documents:** `@react-pdf/renderer` (admission letters, ID cards, receipts), `qrcode` + `bwip-js` (QR/barcodes)
- **Charts & calendar:** Recharts, `react-big-calendar`
- **Deployment:** Vercel

## Prerequisites

- Node.js 20+
- npm
- A [Supabase](https://supabase.com) account (free tier is enough to run this)

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Supabase project

1. Create a new project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy the **Project URL**, **anon public key**, and **service_role key** (keep the service role key secret — it's server-only).
3. In **Authentication → Providers**, confirm Email is enabled.
4. In **Authentication → Multi-Factor**, enable **TOTP** (required for the app's Two-Factor Authentication flow).
5. In **Authentication → URL Configuration**, set the Site URL and add `http://localhost:3000/auth/callback` as a redirect URL for local development (add your production URL here too once deployed — see [Deployment](#deployment)).

## 3. Apply the database schema

In the Supabase dashboard, open **SQL Editor** and run each file in `supabase/migrations/` **in order** (0001 through 0012), then run `supabase/seed/seed.sql`.

This creates every table, RLS policy, trigger, view, and storage bucket (`avatars`, `documents`) the app depends on, and seeds catalog data (courses, resources, articles, webinars, achievements, site settings). It does **not** seed user-linked data (enrollments, certificates, invoices, etc.) — those only make sense once real accounts exist.

> If you're using the [Supabase CLI](https://supabase.com/docs/guides/cli) instead, `supabase db push` against the files in `supabase/migrations/` works the same way — the migrations are plain, ordered SQL and don't rely on any CLI-specific tooling.

## 4. Environment variables

Copy the example file and fill in the values from step 2:

```bash
cp .env.local.example .env.local
```

| Variable | Where to find it | Exposed to browser? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API | Yes (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API | **No — server-only** |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` | Stripe dashboard | Publishable: yes / Secret: no |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` / `PAYSTACK_SECRET_KEY` | Paystack dashboard | Public: yes / Secret: no |
| `NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY` / `FLUTTERWAVE_SECRET_KEY` | Flutterwave dashboard | Public: yes / Secret: no |
| `NEXT_PUBLIC_SITE_URL` | Your app's URL (`http://localhost:3000` locally) | Yes |

The payment provider keys are placeholders for the Payment Manager UI — no live payment integration is wired up yet, so these can be left blank for local development.

Never commit `.env.local` — it's already covered by `.gitignore`.

## 5. Run the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## 6. Create your first account (and your first administrator)

1. Sign up normally through `/register`. New accounts are always created as **student** by default — the signup trigger deliberately ignores any other role value a client might send, so there's no self-service way to become an instructor or admin through the UI.
2. To promote your first account to **administrator**, run this once in the Supabase SQL Editor (replace the email):

   ```sql
   update public.profiles set role = 'administrator'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   After that, you can promote/demote any other user from **Admin → Role Management** in the app itself.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start the production server (after `build`) |
| `npm run lint` | Run ESLint |
| `npm run format` | Run Prettier |

## Project Structure

```
src/
  app/                  Routes (App Router) — marketing pages, auth, /dashboard, /admin
  components/
    marketing/          Public site sections
    auth/                Auth forms
    dashboard/           Student dashboard components
    admin/               Admin dashboard components
    ui/                  shadcn/ui primitives
  lib/
    supabase/            Browser, server, and service-role Supabase clients
    validations/         Zod schemas
    auth/roles.ts        Route ↔ role mapping used by the proxy and pages
  proxy.ts               Route protection + session refresh (Next 16's middleware convention)
  types/database.ts       Hand-written Supabase types (regenerate with `supabase gen types typescript` once you have a CLI-linked project)
supabase/
  migrations/            Ordered SQL migrations (schema, RLS, triggers, storage)
  seed/seed.sql           Catalog/reference seed data
```

## Deployment

### Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and [import it into Vercel](https://vercel.com/new).
2. Add all the environment variables from step 4 above in **Project Settings → Environment Variables** (use your production Supabase project's keys if it's separate from your dev project).
3. Set `NEXT_PUBLIC_SITE_URL` to your production URL (e.g. `https://your-domain.com`).
4. Deploy.
5. Back in Supabase, add `https://your-domain.com/auth/callback` to **Authentication → URL Configuration → Redirect URLs**, and update the **Site URL** if this is your primary environment.

### Notes

- The app has no build-time dependency on a live Supabase connection — it will build successfully even with placeholder env vars — but auth, dashboard, and admin routes need a real, migrated Supabase project to function at runtime.
- Row Level Security is the actual authorization boundary throughout the app (not just UI-level route gating), so there's no additional server configuration needed to keep users scoped to their own data.
