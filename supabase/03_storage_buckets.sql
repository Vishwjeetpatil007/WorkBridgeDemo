-- ============================================================================
-- WorkBridge Phase 2: Storage Buckets & Storage Access Policies
-- Run this THIRD (after 02_rls_policies.sql) in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create buckets (public: avatars & portfolios; private: certificates)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('portfolios', 'portfolios', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('certificates', 'certificates', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 2. AVATARS policies (files stored under `<auth.uid()>/filename`)
drop policy if exists "Public can view avatars" on storage.objects;
create policy "Public can view avatars"
on storage.objects for select
using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar"
on storage.objects for insert
with check (
  bucket_id = 'avatars'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
on storage.objects for update
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
on storage.objects for delete
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- 3. PORTFOLIOS policies (files stored under `<auth.uid()>/filename`)
drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
on storage.objects for select
using (bucket_id = 'portfolios');

drop policy if exists "Workers upload own portfolio images" on storage.objects;
create policy "Workers upload own portfolio images"
on storage.objects for insert
with check (
  bucket_id = 'portfolios'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Workers update own portfolio images" on storage.objects;
create policy "Workers update own portfolio images"
on storage.objects for update
using (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Workers delete own portfolio images" on storage.objects;
create policy "Workers delete own portfolio images"
on storage.objects for delete
using (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. CERTIFICATES policies (private bucket: owner + admin only)
drop policy if exists "Owners and admins can view certificates" on storage.objects;
create policy "Owners and admins can view certificates"
on storage.objects for select
using (
  bucket_id = 'certificates'
  and (
    public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
  )
);

drop policy if exists "Workers upload own certificates" on storage.objects;
create policy "Workers upload own certificates"
on storage.objects for insert
with check (
  bucket_id = 'certificates'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Workers update own certificates" on storage.objects;
create policy "Workers update own certificates"
on storage.objects for update
using (
  bucket_id = 'certificates'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Workers delete own certificates" on storage.objects;
create policy "Workers delete own certificates"
on storage.objects for delete
using (
  bucket_id = 'certificates'
  and (storage.foldername(name))[1] = auth.uid()::text
);
