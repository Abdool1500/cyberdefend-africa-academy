-- Payments, announcements, site settings, audit logs, email broadcasts, and
-- security logs (login history / suspicious-activity flags).

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  offering_id uuid references public.course_offerings (id) on delete set null,
  amount numeric(10, 2) not null,
  currency text not null default 'USD',
  description text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'overdue', 'cancelled')),
  due_date date,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  provider text not null check (provider in ('stripe', 'paystack', 'flutterwave')),
  provider_reference text,
  amount numeric(10, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  audience text not null default 'all' check (audience in ('all', 'students', 'instructors')),
  published_at timestamptz not null default now(),
  created_by uuid references public.profiles (id)
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  target_table text,
  target_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table public.email_broadcasts (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  body text,
  audience text not null default 'all' check (audience in ('all', 'students', 'instructors')),
  sent_at timestamptz,
  sent_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.security_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null check (event_type in ('login', 'logout', 'password_change', 'mfa_enabled', 'mfa_disabled', 'suspicious')),
  ip_address text,
  user_agent text,
  device text,
  is_suspicious boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.announcements enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.email_broadcasts enable row level security;
alter table public.security_logs enable row level security;

-- Invoices/payments are issued and reconciled by trusted server code
-- (payment webhooks run with the service role, which bypasses RLS). Client
-- access here is read-only for the invoice owner, and full for admins.
create policy "invoices_select_own_or_admin"
  on public.invoices for select
  using (auth.uid() = user_id or public.is_admin());
create policy "invoices_admin_write" on public.invoices for all
  using (public.is_admin()) with check (public.is_admin());

create policy "payments_select_own_or_admin"
  on public.payments for select
  using (
    public.is_admin()
    or exists (select 1 from public.invoices i where i.id = payments.invoice_id and i.user_id = auth.uid())
  );
create policy "payments_admin_write" on public.payments for all
  using (public.is_admin()) with check (public.is_admin());

create policy "announcements_select_targeted"
  on public.announcements for select
  using (
    audience = 'all'
    or public.is_admin()
    or (audience = 'students' and public.current_user_role() = 'student')
    or (audience = 'instructors' and public.current_user_role() = 'instructor')
  );
create policy "announcements_admin_write" on public.announcements for all
  using (public.is_admin()) with check (public.is_admin());

create policy "site_settings_admin_only" on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

create policy "audit_logs_admin_only" on public.audit_logs for all
  using (public.is_admin()) with check (public.is_admin());

create policy "email_broadcasts_admin_only" on public.email_broadcasts for all
  using (public.is_admin()) with check (public.is_admin());

-- Users can see and log their own security events (e.g. the change-password
-- flow inserts a row using the caller's own session); only admins can flag
-- something as suspicious after the fact.
create policy "security_logs_select_own_or_admin"
  on public.security_logs for select
  using (auth.uid() = user_id or public.is_admin());
create policy "security_logs_insert_own"
  on public.security_logs for insert
  with check (user_id = auth.uid());
create policy "security_logs_update_admin_only"
  on public.security_logs for update
  using (public.is_admin()) with check (public.is_admin());
