-- Course catalog, semester offerings, instructor assignment, and enrollment.

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  tagline text,
  description text,
  duration text,
  level text,
  certificate_name text,
  created_at timestamptz not null default now()
);

create table public.course_instructors (
  course_id uuid not null references public.courses (id) on delete cascade,
  instructor_id uuid not null references public.profiles (id) on delete cascade,
  primary key (course_id, instructor_id)
);

create table public.course_offerings (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  semester text not null,
  credits integer not null default 3,
  capacity integer,
  status text not null default 'open' check (status in ('open', 'closed', 'in_progress', 'completed')),
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  offering_id uuid not null references public.course_offerings (id) on delete cascade,
  status text not null default 'registered' check (status in ('registered', 'in_progress', 'completed', 'dropped')),
  progress numeric(5, 2) not null default 0 check (progress >= 0 and progress <= 100),
  registered_at timestamptz not null default now(),
  unique (user_id, offering_id)
);

alter table public.courses enable row level security;
alter table public.course_instructors enable row level security;
alter table public.course_offerings enable row level security;
alter table public.enrollments enable row level security;

-- Catalog data is public to any signed-in user; only administrators curate it.
create policy "courses_select_all" on public.courses for select using (true);
create policy "courses_admin_write" on public.courses for all
  using (public.is_admin()) with check (public.is_admin());

create policy "course_instructors_select_all" on public.course_instructors for select using (true);
create policy "course_instructors_admin_write" on public.course_instructors for all
  using (public.is_admin()) with check (public.is_admin());

create policy "course_offerings_select_all" on public.course_offerings for select using (true);
create policy "course_offerings_admin_write" on public.course_offerings for all
  using (public.is_admin()) with check (public.is_admin());

-- Students manage their own enrollment; instructors see rosters for the
-- courses they're assigned to; administrators see everything.
create policy "enrollments_select_own_or_staff"
  on public.enrollments for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (
      select 1
      from public.course_offerings o
      join public.course_instructors ci on ci.course_id = o.course_id
      where o.id = enrollments.offering_id and ci.instructor_id = auth.uid()
    )
  );

create policy "enrollments_insert_own"
  on public.enrollments for insert
  with check (auth.uid() = user_id);

create policy "enrollments_update_own_or_admin"
  on public.enrollments for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
