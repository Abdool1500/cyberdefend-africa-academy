-- Achievements leaderboard needs to show other students' names + points,
-- which the current `profiles` policy deliberately does not allow (a
-- student can only read their own profile, an admin's, or their assigned
-- advisor's). Rather than widen that policy, expose only the two columns a
-- leaderboard needs through a narrow view.
--
-- Deliberately NOT security_invoker: this must run with the owning role's
-- privileges to read full_name across all profiles. Safe because the view
-- exposes nothing beyond name + total points — no email, role, or other
-- profile fields.
create view public.leaderboard as
select
  p.id as user_id,
  p.full_name,
  coalesce(sum(a.points), 0) as total_points
from public.profiles p
left join public.user_achievements ua on ua.user_id = p.id
left join public.achievements a on a.id = ua.achievement_id
where p.role = 'student'
group by p.id, p.full_name
order by total_points desc;

grant select on public.leaderboard to authenticated;
