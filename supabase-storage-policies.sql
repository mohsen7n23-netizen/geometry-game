-- School app storage setup: run once in Supabase Dashboard > SQL Editor.
-- Creates/updates the shared bucket used by lesson audio and PDF handouts.
-- Public read is required for the current getPublicUrl() links in the site.
-- Upload/edit/delete are limited to signed-in Supabase users.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-audio','lesson-audio',true,26214400,
 array['audio/mpeg','audio/mp4','audio/x-m4a','audio/wav','audio/ogg','application/pdf'])
on conflict (id) do update
set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "School files public read" on storage.objects;
create policy "School files public read" on storage.objects for select to anon, authenticated using (bucket_id='lesson-audio');

drop policy if exists "School files signed-in upload" on storage.objects;
create policy "School files signed-in upload" on storage.objects for insert to authenticated with check (bucket_id='lesson-audio');

drop policy if exists "School files signed-in update" on storage.objects;
create policy "School files signed-in update" on storage.objects for update to authenticated using (bucket_id='lesson-audio') with check (bucket_id='lesson-audio');

drop policy if exists "School files signed-in delete" on storage.objects;
create policy "School files signed-in delete" on storage.objects for delete to authenticated using (bucket_id='lesson-audio');
