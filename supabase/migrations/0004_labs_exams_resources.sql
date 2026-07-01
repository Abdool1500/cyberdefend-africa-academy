-- Virtual labs, competency exams, learning resources, and research articles.

create table public.labs (
  id uuid primary key default gen_random_uuid(),
  offering_id uuid not null references public.course_offerings (id) on delete cascade,
  title text not null,
  environment text check (environment in ('kali', 'windows', 'ubuntu', 'cloud')),
  instructions text,
  vm_access_url text,
  created_at timestamptz not null default now()
);

create table public.lab_submissions (
  id uuid primary key default gen_random_uuid(),
  lab_id uuid not null references public.labs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  report_url text,
  status text not null default 'not_started' check (status in ('not_started', 'submitted', 'graded')),
  grade numeric(5, 2),
  feedback text,
  submitted_at timestamptz,
  unique (lab_id, user_id)
);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  offering_id uuid not null references public.course_offerings (id) on delete cascade,
  title text not null,
  duration_minutes integer not null default 60,
  passing_score numeric(5, 2) not null default 70,
  created_at timestamptz not null default now()
);

-- `correct_option` must never reach a student before/during an attempt —
-- see the `exam_questions_for_students` view below, which is the only
-- exam-question surface the student-facing app should query.
create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_option integer not null,
  points numeric(5, 2) not null default 1,
  created_at timestamptz not null default now()
);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score numeric(5, 2),
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses (id) on delete set null,
  title text not null,
  type text not null check (type in ('note', 'video', 'book', 'slide', 'download', 'template', 'tool')),
  url text not null,
  category text,
  created_at timestamptz not null default now()
);

create table public.research_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  category text,
  abstract text,
  url text,
  published_at date,
  created_at timestamptz not null default now()
);

create table public.article_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  article_id uuid not null references public.research_articles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, article_id)
);

alter table public.labs enable row level security;
alter table public.lab_submissions enable row level security;
alter table public.exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.resources enable row level security;
alter table public.research_articles enable row level security;
alter table public.article_bookmarks enable row level security;

create policy "labs_select_enrolled_or_staff"
  on public.labs for select
  using (
    public.is_admin()
    or exists (select 1 from public.course_offerings o join public.course_instructors ci on ci.course_id = o.course_id where o.id = labs.offering_id and ci.instructor_id = auth.uid())
    or exists (select 1 from public.enrollments e where e.offering_id = labs.offering_id and e.user_id = auth.uid())
  );
create policy "labs_staff_write" on public.labs for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "lab_submissions_select_own_or_staff"
  on public.lab_submissions for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (select 1 from public.labs l join public.course_offerings o on o.id = l.offering_id join public.course_instructors ci on ci.course_id = o.course_id where l.id = lab_submissions.lab_id and ci.instructor_id = auth.uid())
  );
create policy "lab_submissions_insert_own"
  on public.lab_submissions for insert
  with check (auth.uid() = user_id);
create policy "lab_submissions_update_own_or_staff"
  on public.lab_submissions for update
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (select 1 from public.labs l join public.course_offerings o on o.id = l.offering_id join public.course_instructors ci on ci.course_id = o.course_id where l.id = lab_submissions.lab_id and ci.instructor_id = auth.uid())
  );

create policy "exams_select_enrolled_or_staff"
  on public.exams for select
  using (
    public.is_admin()
    or exists (select 1 from public.course_offerings o join public.course_instructors ci on ci.course_id = o.course_id where o.id = exams.offering_id and ci.instructor_id = auth.uid())
    or exists (select 1 from public.enrollments e where e.offering_id = exams.offering_id and e.user_id = auth.uid())
  );
create policy "exams_staff_write" on public.exams for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

-- Base table stays staff-only (no student SELECT policy at all — never
-- reachable by a student directly, even via the REST API). Students read
-- questions through the view below instead.
create policy "exam_questions_staff_all"
  on public.exam_questions for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

-- Deliberately NOT security_invoker: this view must run with the owning
-- role's privileges to bypass the staff-only RLS above. Safe because the
-- view (a) never selects `correct_option` and (b) re-implements the same
-- enrollment/staff check as its own WHERE clause, so a student still only
-- ever sees questions for exams they're actually enrolled in.
create view public.exam_questions_for_students as
  select eq.id, eq.exam_id, eq.question, eq.options, eq.points
  from public.exam_questions eq
  join public.exams ex on ex.id = eq.exam_id
  where
    public.is_admin()
    or exists (
      select 1 from public.course_offerings o
      join public.course_instructors ci on ci.course_id = o.course_id
      where o.id = ex.offering_id and ci.instructor_id = auth.uid()
    )
    or exists (
      select 1 from public.enrollments e
      where e.offering_id = ex.offering_id and e.user_id = auth.uid()
    );

grant select on public.exam_questions_for_students to authenticated;

create policy "exam_attempts_select_own_or_staff"
  on public.exam_attempts for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (select 1 from public.exams ex join public.course_offerings o on o.id = ex.offering_id join public.course_instructors ci on ci.course_id = o.course_id where ex.id = exam_attempts.exam_id and ci.instructor_id = auth.uid())
  );
create policy "exam_attempts_insert_own"
  on public.exam_attempts for insert
  with check (auth.uid() = user_id);
create policy "exam_attempts_update_own_or_staff"
  on public.exam_attempts for update
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (select 1 from public.exams ex join public.course_offerings o on o.id = ex.offering_id join public.course_instructors ci on ci.course_id = o.course_id where ex.id = exam_attempts.exam_id and ci.instructor_id = auth.uid())
  );

create policy "resources_select_all" on public.resources for select using (true);
create policy "resources_staff_write" on public.resources for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "research_articles_select_all" on public.research_articles for select using (true);
create policy "research_articles_staff_write" on public.research_articles for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "article_bookmarks_own"
  on public.article_bookmarks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
