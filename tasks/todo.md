
# CyberDefend Africa Academy — Build Plan

Stack: Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion + Lucide Icons, Supabase (Postgres + Auth + Storage), Recharts, React Hook Form + Zod, React PDF, QR code generation, deployed on Vercel.

Approach: phased build, checkpoint after each phase before moving to the next (per CLAUDE.md). Supabase will be wired against placeholder env vars + local sample data until a real project is created.

**Note (Phase 2):** the `profiles` table (id, full_name, role, avatar_url, professional_title, mfa_enabled) was pulled forward from Phase 3 because role-based auth cannot be implemented securely without it — a user's `role` must never be trusted from client-editable `user_metadata`. See `supabase/migrations/0001_profiles_and_auth.sql` for the RLS + trigger design that enforces this server-side.

---

## Phase 0 — Project Scaffolding
- [x] Init Next.js + TypeScript project, Tailwind config, App Router structure
- [x] Install & configure shadcn/ui, Framer Motion, Lucide icons
- [x] Set up fonts (Inter, Poppins, JetBrains Mono) via next/font
- [x] Define dark cybersecurity theme tokens (blue/cyan gradients, glassmorphism utilities, glow effects)
- [x] Base layout, global styles, folder structure (`app/`, `components/`, `lib/`, `types/`, `supabase/`)
- [x] `.env.local.example` with placeholder Supabase vars
- [x] ESLint/Prettier config

## Phase 1 — Marketing Site (Public Pages)
- [x] Hero section (headline, subheadline, Join Waitlist + Explore Courses buttons, `<!-- GOOGLE FORM WAITLIST EMBED HERE -->` placeholder, animated background: particles/grid/glow/terminal)
- [x] About section (mission, founder)
- [x] Featured Programs cards (Ethical Hacking, SOC Analyst, AI Security Engineering)
- [x] Why Choose Us feature grid
- [x] Animated statistics counters
- [x] Testimonials section
- [x] FAQ accordion
- [x] Footer (social, newsletter, quick links, contact, privacy/terms)
- [x] Responsive QA pass (mobile/tablet/desktop) — verified via headless browser screenshots + console error check

## Phase 2 — Authentication
- [x] Supabase client setup (browser + server)
- [x] Login page
- [x] Register page
- [x] Forgot Password page (+ Reset Password page for the emailed link)
- [x] Email Verification page
- [x] Two-Factor Authentication UI (real Supabase MFA/TOTP wiring)
- [x] Role-based routing (student / instructor / administrator)
- [x] Auth middleware / route protection (`src/proxy.ts`, Next 16's renamed middleware convention)
- [x] `profiles` table + RLS pulled forward from Phase 3 (see note below)

## Phase 3 — Database Schema
- [x] `profiles` table + role security (done early in Phase 2 — see note)
- [x] SQL migrations: courses, enrollments, attendance, payments, certificates, notifications, support tickets, leave requests, research articles, security logs (+ calendar, advisors, virtual classroom, labs, exams, resources, webinars, achievements, evaluations, profile details, admissions, ID cards, compliance docs, announcements, site settings, audit logs, email broadcasts)
- [x] Row Level Security policies per table
- [x] Seed script with sample data (catalog/reference data only — see note in seed.sql)
- [x] Validated all 7 migrations + seed script against a real Postgres 16 instance in Docker (not just eyeballed), including a live RLS exploit-attempt smoke test

## Phase 4 — Student Dashboard Shell
- [x] Left sidebar nav (exact 25-item list incl. Logout, icons, active states, collapsible w/ persisted cookie state)
- [x] Top bar (search → command palette, notifications dropdown w/ unread count, profile menu)
- [x] Dashboard home: welcome banner, professional badge, profile photo, current course + progress bar, upcoming events, notifications, recent activity, quick actions, chart
- [x] Loading skeletons, breadcrumbs
- [x] 23 remaining nav routes scaffolded with a shared "coming soon" placeholder (real pages built out batch-by-batch in Phase 5)

## Phase 5 — Student Dashboard Pages (built in batches, checkpointed)
- [x] Batch A: Compliance, Personal Information, Admission Letter (PDF+QR), Course Registration
- [x] Batch B: Training Calendar, Training Advisors, Virtual Classroom, Generate ID Card (PDF+QR+barcode)
- [x] Batch C: Webinar Registration, Achievements, Competency Exam, Resources
- [x] Batch D: Lab Assignment, Leave of Absence, Support Center, Evaluation
- [x] Batch E: Research Articles, Attendance System, Course Allocation, Notifications
- [x] Batch F: Payment Manager (Stripe/Paystack/Flutterwave placeholders), Security Logs, Change Password (with strength meter)

## Phase 6 — Course Pages
- [x] Ethical Hacking course page (curriculum topics, enroll CTA)
- [x] SOC Analyst course page
- [x] AI Security Engineering course page

## Phase 7 — Admin Dashboard (built in batches, checkpointed — like Phase 5)
- [x] Admin Shell: sidebar nav (all 16 sections + Logout), top bar, admin dashboard home (org-wide overview stats)
- [x] Batch A: Student Management, Instructor Management, Admissions, Role Management
- [x] Batch B: Course Management, Attendance, Reports, Analytics
- [x] Batch C: Payments, Certificates, Announcements, Email Broadcast
- [x] Batch D: Website Settings, CMS, Security Center, Audit Logs

## Phase 8 — Polish
- [x] Framer Motion transitions/hover effects across site
- [x] Accessibility pass (contrast, focus states, aria labels)
- [x] Performance pass (image optimization, lazy loading)
- [x] Full responsive QA

## Phase 9 — Security Review (CLAUDE.md requirement)
- [x] Confirm no secrets/keys in client bundle
- [x] Confirm RLS policies enforce role-based access server-side, not just UI hiding
- [x] Check forms for XSS/injection vectors, validate all inputs with Zod
- [x] Confirm auth routes can't be bypassed client-side only

**Findings:**
- Grepped the compiled production client bundle (`.next/static/`) directly for `SUPABASE_SERVICE_ROLE_KEY` and the payment provider secret key names — zero matches. The service-role client (`src/lib/supabase/service.ts`) is only ever imported by 4 `"use server"` action files, never by a client component.
- Every one of the 39 tables across all migrations has RLS explicitly enabled and at least one policy (cross-checked `create table` vs `enable row level security` statement counts — they match exactly). Ran a new consolidated Docker Postgres IDOR sweep (`security_review_idor_test.sql`) targeting the "client calls Supabase directly from the browser" pages (personal info, leave requests, evaluations, lab submissions, exam attempts, webinar registrations, article bookmarks, advisor meetings) — an attacker session was blocked from reading or forging writes into another student's rows on every one of them, while the legitimate owner's own writes all succeeded.
- Found and fixed a real gap: `markAttendance`, `markLogReviewed`, `changeUserRole`, `reviewAdmission`, and `assignInstructorToCourse` took raw positional arguments with no runtime validation at all (relying only on DB constraints as a backstop). Added Zod schemas (`src/lib/validations/admin-actions.ts`) to all 5. Other admin actions already had manual non-empty/numeric checks plus DB enum/CHECK constraints backing them, so were left as-is per the "avoid big rewrites" rule.
- Only one `dangerouslySetInnerHTML` in the whole codebase — the shadcn chart component's `<style>` tag, built from hardcoded color config, never from user input. No other unsafe HTML rendering found; all user-generated text (tickets, announcements, testimonials, feedback) renders through plain JSX (auto-escaped).
- `proxy.ts` uses `supabase.auth.getUser()` (which re-verifies the JWT against Supabase Auth on every request) rather than `getSession()` (which only decodes the local cookie) — confirmed this is the pattern in use, with the role itself re-fetched from `profiles` server-side, never trusted from a client-supplied value. Sensitive route handlers (PDF generation, CSV export) re-check auth/role independently as defense in depth even though their paths are already proxy-gated.
- Confirmed the payment-receipt PDF route relies on RLS (not an explicit ownership check) to prevent IDOR via URL-guessable `paymentId` — a mismatched ID returns 404 rather than leaking existence of another user's payment.

## Phase 10 — Docs & Deployment
- [x] README.md (setup, env vars, Supabase setup, scripts)
- [x] Deployment instructions (Vercel)

---

## Review

**What was built:** A complete CyberDefend Africa Academy platform — public marketing site (hero, about, programs, testimonials, FAQ), full auth flow (login/register/forgot-password/email verification/2FA), a 25-item student dashboard, 3 course detail pages, and a 16-item admin dashboard — on Next.js 16 + Supabase, with Postgres RLS as the sole authorization boundary (no app-level access-control layer duplicating what the database already enforces).

**How it was built:** In 10 checkpointed phases, with the larger phases (student dashboard, admin dashboard) further split into lettered batches so review happened every few features rather than at the very end. Every batch that touched the database was validated against a real Postgres 16 instance in Docker — not just read over — including deliberate privilege-escalation attempts (a student trying to do admin actions, one student trying to read/write another's data). Every batch that touched UI was visually verified via a temporary mock-data route and Playwright screenshots, then the temp route was deleted before moving on.

**Security review (Phase 9) outcome:** No secrets in the client bundle (verified by grepping the actual compiled output, not just the source). All 39 tables have RLS enabled with real policies. A final consolidated IDOR sweep confirmed cross-user reads/writes are blocked everywhere the app queries Supabase directly from the browser. One real gap was found and fixed: 5 admin server actions had zero input validation (relying only on DB constraints) — added Zod schemas for all 5. Auth route protection re-verifies the session against Supabase Auth on every request rather than trusting the cookie, and sensitive routes (PDF/CSV generation) re-check authorization independently as defense in depth.

**Known scope boundaries (intentional, not oversights):**
- The Instructor role has only a placeholder landing page — the spec's dashboard nav lists were for Student and Admin; a full Instructor-specific dashboard was never separately scoped and would need its own requirements pass.
- Payment provider integration (Stripe/Paystack/Flutterwave) is UI-and-schema-complete but not wired to a live payment API — `recordPayment` records what a webhook would eventually confirm.
- Email Broadcast records what would be sent; no SMTP/Resend/SendGrid provider is connected.
- CMS-managed testimonials/FAQs are stored and editable in the admin panel but the public marketing pages still render from static data, consistent with the Phase 6 decision to keep the marketing site static rather than rewire it to fetch from the DB.
