-- Private bucket for user-submitted documents: lab assignment reports and
-- leave-of-absence supporting documents. Unlike `avatars`, this bucket is
-- NOT public — files are personal submissions, not public content. Same
-- per-user folder convention (`{user_id}/...`) for ownership-scoped RLS,
-- plus read access for instructors/admins who need to review submissions.

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "documents_owner_all"
  on storage.objects for all
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "documents_staff_read"
  on storage.objects for select
  using (bucket_id = 'documents' and public.is_instructor_or_admin());
