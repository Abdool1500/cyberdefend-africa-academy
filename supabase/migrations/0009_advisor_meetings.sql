-- Batch B (Training Advisors) needs two things the schema doesn't have yet:
--   1. A student must be able to read their *assigned advisor's* profile
--      (name, avatar, title) — the existing profiles policy only allows a
--      user to read their own row or an administrator to read every row.
--   2. A place to record meeting requests a student sends their advisor.

create policy "profiles_select_assigned_advisor"
  on public.profiles for select
  using (
    exists (
      select 1
      from public.advisor_assignments aa
      join public.advisors a on a.id = aa.advisor_id
      where aa.student_id = auth.uid() and a.instructor_id = profiles.id
    )
  );

create table public.advisor_meetings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  advisor_id uuid not null references public.advisors (id) on delete cascade,
  proposed_at timestamptz not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.advisor_meetings enable row level security;

create policy "advisor_meetings_select_own_or_staff"
  on public.advisor_meetings for select
  using (
    auth.uid() = student_id
    or public.is_admin()
    or exists (select 1 from public.advisors a where a.id = advisor_meetings.advisor_id and a.instructor_id = auth.uid())
  );

create policy "advisor_meetings_insert_own"
  on public.advisor_meetings for insert
  with check (auth.uid() = student_id);

create policy "advisor_meetings_update_own_or_staff"
  on public.advisor_meetings for update
  using (
    auth.uid() = student_id
    or public.is_admin()
    or exists (select 1 from public.advisors a where a.id = advisor_meetings.advisor_id and a.instructor_id = auth.uid())
  );
