alter table public.vessels
  add column if not exists features text[] not null default '{}',
  add column if not exists photo_storage_bucket text,
  add column if not exists photo_storage_path text,
  add column if not exists photo_original_filename text;

do $$
begin
  alter table public.vessels
    add constraint vessels_photo_bucket_check
    check (photo_storage_bucket is null or photo_storage_bucket = 'vessel-photos');
exception
  when duplicate_object then null;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vessel-photos',
  'vessel-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read own vessel photo objects" on storage.objects;
create policy "Users can read own vessel photo objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'vessel-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can upload own vessel photo objects" on storage.objects;
create policy "Users can upload own vessel photo objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'vessel-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can update own vessel photo objects" on storage.objects;
create policy "Users can update own vessel photo objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'vessel-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'vessel-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own vessel photo objects" on storage.objects;
create policy "Users can delete own vessel photo objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'vessel-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);
