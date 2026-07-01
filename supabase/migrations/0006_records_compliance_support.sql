-- Extended profile details, certificates, admissions, ID cards, compliance
-- documents, leave requests, and the support ticket system.

create table public.profile_details (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  phone text,
  address text,
  emergency_contact_name text,
  emergency_contact_phone text,
  skills text[] not null default '{}',
  experience jsonb not null default '[]'::jsonb,
  passport_url text,
  updated_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  offering_id uuid references public.course_offerings (id) on delete set null,
  title text not null,
  certificate_url text,
  verification_code text not null unique default encode(gen_random_bytes(8), 'hex'),
  issued_at timestamptz not null default now()
);

create table public.admission_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  program text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz
);

create table public.id_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  card_number text not null unique,
  qr_payload text,
  issued_at timestamptz not null default now()
);

create table public.compliance_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('policy', 'student_agreement', 'academic_regulation', 'cyber_ethics')),
  file_url text not null,
  version text,
  published_at timestamptz not null default now()
);

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  documents_url text,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject text not null,
  description text,
  category text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.profile_details enable row level security;
alter table public.certificates enable row level security;
alter table public.admission_applications enable row level security;
alter table public.id_cards enable row level security;
alter table public.compliance_documents enable row level security;
alter table public.leave_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

create policy "profile_details_select_own_or_admin"
  on public.profile_details for select
  using (auth.uid() = user_id or public.is_admin());
create policy "profile_details_upsert_own"
  on public.profile_details for insert
  with check (auth.uid() = user_id);
create policy "profile_details_update_own_or_admin"
  on public.profile_details for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Certificates are issued by staff, not self-service. Public verification
-- (e.g. a "verify this certificate" page) should go through a server route
-- using the service-role key rather than opening SELECT to anon here.
create policy "certificates_select_own_or_staff"
  on public.certificates for select
  using (auth.uid() = user_id or public.is_instructor_or_admin());
create policy "certificates_staff_write" on public.certificates for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "admission_applications_select_own_or_admin"
  on public.admission_applications for select
  using (auth.uid() = user_id or public.is_admin());
create policy "admission_applications_insert_own"
  on public.admission_applications for insert
  with check (auth.uid() = user_id);
create policy "admission_applications_admin_update"
  on public.admission_applications for update
  using (public.is_admin()) with check (public.is_admin());

create policy "id_cards_select_own_or_admin"
  on public.id_cards for select
  using (auth.uid() = user_id or public.is_admin());
create policy "id_cards_admin_write" on public.id_cards for all
  using (public.is_admin()) with check (public.is_admin());

create policy "compliance_documents_select_all" on public.compliance_documents for select using (true);
create policy "compliance_documents_admin_write" on public.compliance_documents for all
  using (public.is_admin()) with check (public.is_admin());

create policy "leave_requests_select_own_or_admin"
  on public.leave_requests for select
  using (auth.uid() = user_id or public.is_admin());
create policy "leave_requests_insert_own"
  on public.leave_requests for insert
  with check (auth.uid() = user_id);
create policy "leave_requests_update_own_pending_or_admin"
  on public.leave_requests for update
  using ((auth.uid() = user_id and status = 'pending') or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "support_tickets_select_own_or_admin"
  on public.support_tickets for select
  using (auth.uid() = user_id or public.is_admin());
create policy "support_tickets_insert_own"
  on public.support_tickets for insert
  with check (auth.uid() = user_id);
create policy "support_tickets_update_own_or_admin"
  on public.support_tickets for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "support_messages_select_participant"
  on public.support_messages for select
  using (
    public.is_admin()
    or exists (select 1 from public.support_tickets t where t.id = support_messages.ticket_id and t.user_id = auth.uid())
  );
create policy "support_messages_insert_participant"
  on public.support_messages for insert
  with check (
    sender_id = auth.uid()
    and (
      public.is_admin()
      or exists (select 1 from public.support_tickets t where t.id = support_messages.ticket_id and t.user_id = auth.uid())
    )
  );
