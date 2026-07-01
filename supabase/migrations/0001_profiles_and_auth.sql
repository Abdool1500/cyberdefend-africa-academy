-- Phase 2: profiles table + secure role assignment.
--
-- Security model: a user's `role` (student / instructor / administrator)
-- determines what they can access across the whole app, so it must never be
-- writable by the client directly. Two things enforce that here:
--   1. `handle_new_user()` populates the profile from auth signup metadata,
--      but clamps the role to 'student' or 'instructor' — 'administrator'
--      can never be created through public sign-up.
--   2. `prevent_role_self_update()` blocks any change to `role` unless it is
--      performed with the service-role key (i.e. from trusted server code,
--      such as the future admin panel), even if RLS would otherwise allow
--      the row update.

create type public.user_role as enum ('student', 'instructor', 'administrator');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  -- Denormalized copy of auth.users.email, kept in sync by the triggers
  -- below. Exists so RLS-protected reads of `profiles` (e.g. a student
  -- viewing their assigned advisor) can surface an email address without
  -- exposing the internal `auth.users` table.
  email text,
  role public.user_role not null default 'student',
  avatar_url text,
  professional_title text,
  mfa_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Role-check helpers used by this table's own policies (and by every other
-- table's policies from Phase 3 onward). SECURITY DEFINER + a fixed
-- search_path lets these read `profiles` as their owner, bypassing RLS for
-- that internal read — which is required here: a plain subquery on
-- `profiles` inside a policy defined on `profiles` would re-trigger the same
-- policy recursively and error with "infinite recursion detected in policy".
create or replace function public.current_user_role()
returns public.user_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.current_user_role() = 'administrator';
$$;

create or replace function public.is_instructor_or_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select public.current_user_role() in ('instructor', 'administrator');
$$;

-- Users can read their own profile; administrators can read every profile
-- (needed for the admin panel's Student/Instructor Management screens).
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.is_admin()
  );

-- Users may update their own profile (role changes are blocked by the
-- trigger below regardless of this policy).
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Keep updated_at current on every row change.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Block client-side role escalation: only the service role (trusted server
-- code) may change `role` after the profile has been created.
create or replace function public.prevent_role_self_update()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and auth.role() <> 'service_role' then
    raise exception 'Only an administrator can change a user''s role';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_self_update
  before update on public.profiles
  for each row
  execute function public.prevent_role_self_update();

-- Auto-create a profile row whenever a new auth user is created. Runs as
-- SECURITY DEFINER (owner privileges) so it bypasses RLS for the insert.
-- The requested role from signup metadata is whitelisted here — 'administrator'
-- is never accepted from this path.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when requested_role in ('student', 'instructor') then requested_role::public.user_role else 'student' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Keep profiles.email in sync if a user changes their auth email later.
create or replace function public.handle_user_email_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function public.handle_user_email_update();
