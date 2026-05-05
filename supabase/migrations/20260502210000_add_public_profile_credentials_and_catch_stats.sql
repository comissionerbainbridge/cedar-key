alter table public.profiles
  add column if not exists credentials text,
  add column if not exists profile_highlight text;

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
  profile_highlight text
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
    profiles.profile_highlight
  from public.profiles
  where profiles.id = captain_id
    and profiles.onboarding_completed_at is not null
  limit 1;
$$;

create or replace function public.get_public_captain_catch_stats(captain_id uuid)
returns table (
  species text,
  total_quantity integer,
  trophy_catch_id uuid,
  trophy_weight numeric,
  trophy_length numeric,
  trophy_trip_id uuid,
  trophy_trip_date date,
  trophy_photo_storage_bucket text,
  trophy_photo_storage_path text,
  trophy_photo_original_filename text
)
language sql
security definer
set search_path = public
as $$
  with visible_catches as (
    select
      catch_entries.*,
      trips.trip_date,
      media_assets.storage_bucket as photo_storage_bucket,
      media_assets.storage_path as photo_storage_path,
      media_assets.original_filename as photo_original_filename,
      row_number() over (
        partition by lower(catch_entries.species)
        order by
          coalesce(catch_entries.estimated_weight, 0) desc,
          coalesce(catch_entries.estimated_length_inches, 0) desc,
          catch_entries.quantity desc,
          catch_entries.created_at asc
      ) as trophy_rank
    from public.catch_entries
    join public.trips
      on trips.id = catch_entries.trip_id
      and trips.user_id = catch_entries.user_id
    join public.profiles
      on profiles.id = catch_entries.user_id
    left join public.media_assets
      on media_assets.id = catch_entries.photo_ids[1]
      and media_assets.user_id = catch_entries.user_id
      and media_assets.media_type = 'image'
    where catch_entries.user_id = captain_id
      and profiles.onboarding_completed_at is not null
      and catch_entries.verification_status in ('captain_logged', 'captain_verified')
  )
  select
    stats.species,
    stats.total_quantity::integer,
    trophy.id as trophy_catch_id,
    trophy.estimated_weight as trophy_weight,
    trophy.estimated_length_inches as trophy_length,
    trophy.trip_id as trophy_trip_id,
    trophy.trip_date as trophy_trip_date,
    trophy.photo_storage_bucket as trophy_photo_storage_bucket,
    trophy.photo_storage_path as trophy_photo_storage_path,
    trophy.photo_original_filename as trophy_photo_original_filename
  from (
    select
      visible_catches.species,
      lower(visible_catches.species) as species_key,
      sum(visible_catches.quantity) as total_quantity
    from visible_catches
    group by visible_catches.species, lower(visible_catches.species)
  ) stats
  join visible_catches trophy
    on lower(trophy.species) = stats.species_key
    and trophy.trophy_rank = 1
  order by stats.total_quantity desc, stats.species asc;
$$;

grant execute on function public.get_public_captain_profile(uuid) to anon, authenticated;
grant execute on function public.get_public_captain_catch_stats(uuid) to anon, authenticated;
