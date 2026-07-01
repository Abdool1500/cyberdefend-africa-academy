-- Webinars, achievements/leaderboard, course evaluations, and notifications.

create table public.webinars (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  host text,
  scheduled_at timestamptz not null,
  registration_deadline timestamptz,
  join_url text,
  created_at timestamptz not null default now()
);

create table public.webinar_registrations (
  id uuid primary key default gen_random_uuid(),
  webinar_id uuid not null references public.webinars (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  registered_at timestamptz not null default now(),
  unique (webinar_id, user_id)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text,
  points integer not null default 0
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- Note: instructor visibility here is intentionally not anonymized (the
-- instructor of the offering can see who left which rating). A production
-- deployment may want to anonymize this further; out of scope for this pass.
create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  offering_id uuid not null references public.course_offerings (id) on delete cascade,
  instructor_rating integer check (instructor_rating between 1 and 5),
  course_rating integer check (course_rating between 1 and 5),
  feedback text,
  submitted_at timestamptz not null default now(),
  unique (user_id, offering_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  message text,
  type text not null default 'info' check (type in ('info', 'success', 'warning', 'alert')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.webinars enable row level security;
alter table public.webinar_registrations enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.evaluations enable row level security;
alter table public.notifications enable row level security;

create policy "webinars_select_all" on public.webinars for select using (true);
create policy "webinars_staff_write" on public.webinars for all
  using (public.is_instructor_or_admin()) with check (public.is_instructor_or_admin());

create policy "webinar_registrations_select_own_or_staff"
  on public.webinar_registrations for select
  using (auth.uid() = user_id or public.is_instructor_or_admin());
create policy "webinar_registrations_own_write"
  on public.webinar_registrations for insert
  with check (auth.uid() = user_id);
create policy "webinar_registrations_own_delete"
  on public.webinar_registrations for delete
  using (auth.uid() = user_id);

-- Catalog + leaderboard data: any signed-in user can read both (the
-- leaderboard is a shared cohort view), only admins curate the catalog or
-- grant achievements.
create policy "achievements_select_all" on public.achievements for select using (true);
create policy "achievements_admin_write" on public.achievements for all
  using (public.is_admin()) with check (public.is_admin());

create policy "user_achievements_select_all" on public.user_achievements for select using (true);
create policy "user_achievements_admin_write" on public.user_achievements for all
  using (public.is_admin()) with check (public.is_admin());

create policy "evaluations_select_own_or_staff"
  on public.evaluations for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (select 1 from public.course_offerings o join public.course_instructors ci on ci.course_id = o.course_id where o.id = evaluations.offering_id and ci.instructor_id = auth.uid())
  );
create policy "evaluations_insert_own"
  on public.evaluations for insert
  with check (auth.uid() = user_id);

create policy "notifications_select_own"
  on public.notifications for select
  using (auth.uid() = user_id);
create policy "notifications_update_own"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
