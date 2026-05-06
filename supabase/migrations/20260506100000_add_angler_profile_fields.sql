alter table public.profiles
  add column if not exists username text,
  add column if not exists angler_display_name text,
  add column if not exists angler_bio text,
  add column if not exists favorite_fish_tale text,
  add column if not exists angler_default_region_id uuid references public.regions(id) on delete set null,
  add column if not exists angler_favorite_species_ids uuid[] not null default '{}',
  add column if not exists angler_onboarding_completed_at timestamptz;

with normalized_profiles as (
  select
    id,
    coalesce(
      nullif(
        trim(
          both '-'
          from lower(
            regexp_replace(
              coalesce(captain_name, business_name, 'angler'),
              '[^a-zA-Z0-9_]+',
              '-',
              'g'
            )
          )
        ),
        ''
      ),
      'angler'
    ) as username_base
  from public.profiles
  where onboarding_completed_at is not null
)
update public.profiles
set
  angler_display_name = coalesce(
    angler_display_name,
    captain_name,
    business_name,
    split_part(public.profiles.id::text, '-', 1)
  ),
  username = coalesce(
    username,
    substring(normalized_profiles.username_base from 1 for 21) ||
      '-' ||
      split_part(public.profiles.id::text, '-', 1)
  ),
  angler_onboarding_completed_at = coalesce(
    angler_onboarding_completed_at,
    onboarding_completed_at
  )
from normalized_profiles
where public.profiles.id = normalized_profiles.id;

update public.profiles
set username = trim(both '-' from username)
where username is not null;

do $$
begin
  alter table public.profiles
    add constraint profiles_username_format_check
    check (
      username is null
      or username ~ '^[a-z0-9][a-z0-9_-]{2,29}$'
    );
exception
  when duplicate_object then null;
end $$;

create unique index if not exists profiles_username_unique_idx
  on public.profiles (username)
  where username is not null;

create index if not exists profiles_angler_onboarding_idx
  on public.profiles (angler_onboarding_completed_at);
