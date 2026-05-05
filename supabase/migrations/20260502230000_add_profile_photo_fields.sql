alter table public.profiles
  add column if not exists profile_photo_storage_bucket text,
  add column if not exists profile_photo_storage_path text,
  add column if not exists profile_photo_original_filename text;

do $$
begin
  alter table public.profiles
    add constraint profiles_photo_bucket_check
    check (profile_photo_storage_bucket is null or profile_photo_storage_bucket = 'profile-photos');
exception
  when duplicate_object then null;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-photos',
  'profile-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop function if exists public.get_public_captain_profile(uuid);

create or replace function public.get_public_captain_profile(captain_id uuid)
returns table (
  id uuid,
  captain_name text,
  business_name text,
  home_port text,
  website_url text,
  booking_url text,
  preferred_tone text,
  preferred_cta text,
  credentials text,
  profile_highlight text,
  profile_photo_storage_bucket text,
  profile_photo_storage_path text,
  profile_photo_original_filename text
)
language sql
security definer
set search_path = public
as $$
  select
    profiles.id,
    profiles.captain_name,
    profiles.business_name,
    profiles.home_port,
    profiles.website_url,
    profiles.booking_url,
    profiles.preferred_tone,
    profiles.preferred_cta,
    profiles.credentials,
    profiles.profile_highlight,
    profiles.profile_photo_storage_bucket,
    profiles.profile_photo_storage_path,
    profiles.profile_photo_original_filename
  from public.profiles
  where profiles.id = captain_id
    and profiles.onboarding_completed_at is not null
  limit 1;
$$;

grant execute on function public.get_public_captain_profile(uuid) to anon, authenticated;

drop policy if exists "Users can read own profile photo objects" on storage.objects;
create policy "Users can read own profile photo objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can upload own profile photo objects" on storage.objects;
create policy "Users can upload own profile photo objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can update own profile photo objects" on storage.objects;
create policy "Users can update own profile photo objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own profile photo objects" on storage.objects;
create policy "Users can delete own profile photo objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Public can read profile photo objects" on storage.objects;
create policy "Public can read profile photo objects"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'profile-photos');
