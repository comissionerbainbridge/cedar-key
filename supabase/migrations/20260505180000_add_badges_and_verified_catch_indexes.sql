do $$
begin
  create type public.badge_type as enum (
    'species',
    'region',
    'contest',
    'verification',
    'customer',
    'content'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  badge_type public.badge_type not null,
  region_id uuid references public.regions(id) on delete set null,
  species_id uuid references public.species(id) on delete set null,
  criteria_json jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint badges_name_not_blank check (length(trim(name)) > 0),
  constraint badges_slug_not_blank check (length(trim(slug)) > 0),
  constraint badges_description_not_blank check (length(trim(description)) > 0)
);

create table if not exists public.captain_badges (
  id uuid primary key default gen_random_uuid(),
  captain_profile_id uuid not null references public.captain_profiles(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  source_record_id uuid,
  notes text,
  created_at timestamptz not null default now(),
  unique (captain_profile_id, badge_id)
);

insert into public.badges (
  name,
  slug,
  description,
  badge_type,
  region_id,
  species_id,
  criteria_json
)
values
  (
    'Big Bend Redfish Seeker',
    'big-bend-redfish-seeker',
    'Documents redfish catches in the Big Bend region.',
    'species',
    (select id from public.regions where slug = 'big-bend'),
    (select id from public.species where slug = 'redfish'),
    '{"minimum_documented_catches": 1}'::jsonb
  ),
  (
    'Tampa Bay Snook Specialist',
    'tampa-bay-snook-specialist',
    'Documents snook catches in the Tampa Bay region.',
    'species',
    (select id from public.regions where slug = 'tampa-bay'),
    (select id from public.species where slug = 'snook'),
    '{"minimum_documented_catches": 1}'::jsonb
  ),
  (
    'Keys Tarpon Chaser',
    'keys-tarpon-chaser',
    'Documents tarpon catches in the Florida Keys.',
    'species',
    (select id from public.regions where slug = 'florida-keys'),
    (select id from public.species where slug = 'tarpon'),
    '{"minimum_documented_catches": 1}'::jsonb
  ),
  (
    'Most Verified Species Caught',
    'most-verified-species-caught',
    'Tracks breadth of documented species history.',
    'verification',
    null,
    null,
    '{"minimum_documented_species": 5}'::jsonb
  ),
  (
    'Photo-Proven Captain',
    'photo-proven-captain',
    'Uses photo-backed trip and catch records as public proof.',
    'verification',
    null,
    null,
    '{"requires_photo_evidence": true}'::jsonb
  ),
  (
    'Consistent Catch Logger',
    'consistent-catch-logger',
    'Keeps structured catch records across repeated trips.',
    'verification',
    null,
    null,
    '{"minimum_catch_records": 10}'::jsonb
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  badge_type = excluded.badge_type,
  region_id = excluded.region_id,
  species_id = excluded.species_id,
  criteria_json = excluded.criteria_json,
  active = true,
  updated_at = now();

create index if not exists badges_active_type_idx
  on public.badges (active, badge_type);

create index if not exists badges_region_species_idx
  on public.badges (region_id, species_id);

create index if not exists captain_badges_captain_awarded_idx
  on public.captain_badges (captain_profile_id, awarded_at desc);

create index if not exists catch_entries_species_region_verification_idx
  on public.catch_entries (species_id, region_id, verification_status);

drop trigger if exists set_badges_updated_at on public.badges;
create trigger set_badges_updated_at
before update on public.badges
for each row execute function public.set_updated_at();

alter table public.badges enable row level security;
alter table public.captain_badges enable row level security;

drop policy if exists "Public can read active badges" on public.badges;
create policy "Public can read active badges"
on public.badges for select
to anon, authenticated
using (active = true);

drop policy if exists "Public can read captain badges" on public.captain_badges;
create policy "Public can read captain badges"
on public.captain_badges for select
to anon, authenticated
using (
  exists (
    select 1
    from public.captain_profiles
    where captain_profiles.id = captain_badges.captain_profile_id
      and captain_profiles.public_visibility = true
  )
);

drop policy if exists "Business managers can manage captain badges" on public.captain_badges;
create policy "Business managers can manage captain badges"
on public.captain_badges for all
to authenticated
using (
  exists (
    select 1
    from public.business_captains
    where business_captains.captain_profile_id = captain_badges.captain_profile_id
      and public.can_manage_business(business_captains.business_id)
  )
)
with check (
  exists (
    select 1
    from public.business_captains
    where business_captains.captain_profile_id = captain_badges.captain_profile_id
      and public.can_manage_business(business_captains.business_id)
  )
);
