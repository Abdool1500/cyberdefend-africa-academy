-- Training calendar, advisor assignment, virtual classroom sessions, and
-- attendance tracking against those sessions.

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_type text not null check (event_type in ('class', 'exam', 'deadline', 'event')),
  course_id uuid references public.courses (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.advisors (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null unique references public.profiles (id) on delete cascade,
  bio text,
  office_hours text,
  created_at timestamptz not null default now()
);

create table public.advisor_assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references public.profiles (id) on delete cascade,
  advisor_id uuid not null references public.advisors (id) on delete cascade,
  assigned_at timestamptz not null default now()
);

create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  offering_id uuid not null references public.course_offerings (id) on delete cascade,
  title text not null,
  meeting_provider text check (meeting_provider in ('zoom', 'google_meet')),
  meeting_url text,
  recording_url text,
  scheduled_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.class_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'present' check (status in ('present', 'absent', 'late')),
  method text not null default 'manual' check (method in ('qr', 'manual')),
  marked_by uuid references public.profiles (id),
  marked_at timestamptz not null default now(),
  unique (session_id, user_id)
);

alter table public.calendar_events enable row level security;
alter table public.advisors enable row level security;
alter table public.advisor_assignments enable row level security;
alter table public.class_sessions enable row level security;
alter table public.attendance_records enable row level security;

create policy "calendar_events_select_all" on public.calendar_events for select using (true);
create policy "calendar_events_staff_write" on public.calendar_events for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "advisors_select_all" on public.advisors for select using (true);
create policy "advisors_admin_write" on public.advisors for all
  using (public.is_admin()) with check (public.is_admin());

create policy "advisor_assignments_select_own_or_staff"
  on public.advisor_assignments for select
  using (
    auth.uid() = student_id
    or public.is_admin()
    or exists (select 1 from public.advisors a where a.id = advisor_assignments.advisor_id and a.instructor_id = auth.uid())
  );
create policy "advisor_assignments_admin_write" on public.advisor_assignments for all
  using (public.is_admin()) with check (public.is_admin());

create policy "class_sessions_select_enrolled_or_staff"
  on public.class_sessions for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.course_offerings o
      join public.course_instructors ci on ci.course_id = o.course_id
      where o.id = class_sessions.offering_id and ci.instructor_id = auth.uid()
    )
    or exists (
      select 1 from public.enrollments e
      where e.offering_id = class_sessions.offering_id and e.user_id = auth.uid()
    )
  );
create policy "class_sessions_staff_write" on public.class_sessions for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "attendance_select_own_or_staff"
  on public.attendance_records for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (
      select 1 from public.class_sessions s
      join public.course_offerings o on o.id = s.offering_id
      join public.course_instructors ci on ci.course_id = o.course_id
      where s.id = attendance_records.session_id and ci.instructor_id = auth.uid()
    )
  );
create policy "attendance_staff_write" on public.attendance_records for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());
