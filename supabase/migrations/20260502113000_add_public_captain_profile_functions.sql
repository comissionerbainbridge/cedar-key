create or replace function public.get_public_captain_profile(captain_id uuid)
returns table (
  id uuid,
  captain_name text,
  business_name text,
  home_port text,
  website_url text,
  booking_url text,
  preferred_tone text,
  preferred_cta text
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
    profiles.preferred_cta
  from public.profiles
  where profiles.id = captain_id
    and profiles.onboarding_completed_at is not null
  limit 1;
$$;

create or replace function public.get_public_captain_vessels(captain_id uuid)
returns table (
  id uuid,
  name text,
  vessel_type text,
  max_passengers integer,
  draft text,
  purpose text,
  features text[],
  photo_storage_bucket text,
  photo_storage_path text,
  photo_original_filename text
)
language sql
security definer
set search_path = public
as $$
  select
    vessels.id,
    vessels.name,
    vessels.vessel_type,
    vessels.max_passengers,
    vessels.draft,
    vessels.purpose,
    vessels.features,
    vessels.photo_storage_bucket,
    vessels.photo_storage_path,
    vessels.photo_original_filename
  from public.vessels
  join public.profiles on profiles.id = vessels.user_id
  where vessels.user_id = captain_id
    and vessels.is_active = true
    and profiles.onboarding_completed_at is not null
  order by vessels.created_at asc;
$$;

create or replace function public.get_public_captain_vessel(
  captain_id uuid,
  vessel_id uuid
)
returns table (
  id uuid,
  name text,
  vessel_type text,
  max_passengers integer,
  draft text,
  purpose text,
  features text[],
  photo_storage_bucket text,
  photo_storage_path text,
  photo_original_filename text
)
language sql
security definer
set search_path = public
as $$
  select
    vessels.id,
    vessels.name,
    vessels.vessel_type,
    vessels.max_passengers,
    vessels.draft,
    vessels.purpose,
    vessels.features,
    vessels.photo_storage_bucket,
    vessels.photo_storage_path,
    vessels.photo_original_filename
  from public.vessels
  join public.profiles on profiles.id = vessels.user_id
  where vessels.user_id = captain_id
    and vessels.id = vessel_id
    and vessels.is_active = true
    and profiles.onboarding_completed_at is not null
  limit 1;
$$;

grant execute on function public.get_public_captain_profile(uuid) to anon, authenticated;
grant execute on function public.get_public_captain_vessels(uuid) to anon, authenticated;
grant execute on function public.get_public_captain_vessel(uuid, uuid) to anon, authenticated;

drop policy if exists "Public can read vessel photo objects" on storage.objects;
create policy "Public can read vessel photo objects"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'vessel-photos');
