-- ProjectHub Phase 2 Migration 3: Storage Bucket Policies & Starter Categories

-- 1. Create public storage bucket for project images (5 MB limit, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Storage RLS policies for project-images bucket
drop policy if exists "Public can view project images" on storage.objects;
create policy "Public can view project images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'project-images');

drop policy if exists "Admins can upload project images" on storage.objects;
create policy "Admins can upload project images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "Admins can update project images" on storage.objects;
create policy "Admins can update project images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'project-images' and public.is_admin())
  with check (bucket_id = 'project-images' and public.is_admin());

drop policy if exists "Admins can delete project images" on storage.objects;
create policy "Admins can delete project images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-images' and public.is_admin());

-- 3. Optional starter categories
insert into public.categories (name, slug, description)
values
  ('Web Apps', 'web-apps', 'Full-stack and frontend web applications.'),
  ('Mobile Apps', 'mobile-apps', 'iOS, Android, and cross-platform mobile builds.'),
  ('AI & ML', 'ai-ml', 'Machine learning, NLP, and AI-powered tools.'),
  ('Academic', 'academic', 'University, school, and coursework projects.'),
  ('Developer Tools', 'developer-tools', 'CLIs, libraries, extensions, and productivity utilities.')
on conflict (slug) do nothing;
