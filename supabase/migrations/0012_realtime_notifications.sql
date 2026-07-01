-- Enables Supabase Realtime (postgres_changes) for notifications, so the
-- dashboard bell can update live instead of only on page refresh. RLS still
-- applies to realtime subscriptions — a client only receives change events
-- for rows it's allowed to SELECT, so this does not widen access.
alter publication supabase_realtime add table public.notifications;
