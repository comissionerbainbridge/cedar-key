do $$
begin
  create type public.region_type as enum (
    'state',
    'coast',
    'region',
    'local_area',
    'port'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.regions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_region_id uuid references public.regions(id) on delete set null,
  region_type public.region_type not null,
  description text,
  state text,
  country text not null default 'US',
  latitude numeric,
  longitude numeric,
  active boolean not null default true,
  display_order integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint regions_name_not_blank check (length(trim(name)) > 0),
  constraint regions_slug_not_blank check (length(trim(slug)) > 0)
);

create table if not exists public.species (
  id uuid primary key default gen_random_uuid(),
  common_name text not null,
  slug text not null unique,
  scientific_name text,
  category text,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint species_common_name_not_blank check (length(trim(common_name)) > 0),
  constraint species_slug_not_blank check (length(trim(slug)) > 0)
);

create table if not exists public.region_species (
  region_id uuid not null references public.regions(id) on delete cascade,
  species_id uuid not null references public.species(id) on delete cascade,
  seasonal_notes text,
  display_order integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (region_id, species_id)
);

create table if not exists public.business_regions (
  business_id uuid not null references public.businesses(id) on delete cascade,
  region_id uuid not null references public.regions(id) on delete cascade,
  relationship_type text not null default 'service',
  primary key (business_id, region_id),
  created_at timestamptz not null default now(),
  constraint business_regions_relationship_type_check check (
    relationship_type in ('primary', 'service')
  )
);

do $$
begin
  alter table public.businesses
    add constraint businesses_primary_region_id_fkey
    foreign key (primary_region_id) references public.regions(id) on delete set null
    not valid;
exception
  when duplicate_object then null;
end $$;

alter table public.businesses
  validate constraint businesses_primary_region_id_fkey;

alter table public.vessels
  add column if not exists home_region_id uuid references public.regions(id) on delete set null;

alter table public.customers
  add column if not exists default_region_id uuid references public.regions(id) on delete set null,
  add column if not exists favorite_species_ids uuid[] not null default '{}',
  add column if not exists preferred_charter_types text[] not null default '{}';

alter table public.trips
  add column if not exists region_id uuid references public.regions(id) on delete set null;

alter table public.catch_entries
  add column if not exists species_id uuid references public.species(id) on delete set null,
  add column if not exists region_id uuid references public.regions(id) on delete set null;

insert into public.regions (
  name,
  slug,
  parent_region_id,
  region_type,
  description,
  state,
  latitude,
  longitude,
  display_order
)
values
  ('Florida', 'florida', null, 'state', 'Florida charter fishing regions.', 'FL', 27.6648, -81.5158, 10),
  ('Florida Gulf Coast', 'florida-gulf-coast', null, 'coast', 'The Gulf side of Florida, from the Panhandle through the Keys.', 'FL', 28.5, -83.5, 20),
  ('Big Bend', 'big-bend', null, 'region', 'Old Florida inshore and nearshore waters around the Big Bend.', 'FL', 29.3, -83.1, 30),
  ('Cedar Key', 'cedar-key', null, 'port', 'Cedar Key charter waters and nearby islands.', 'FL', 29.1386, -83.0351, 40),
  ('Steinhatchee', 'steinhatchee', null, 'port', 'Steinhatchee and nearby Big Bend waters.', 'FL', 29.6719, -83.3876, 50),
  ('Crystal River', 'crystal-river', null, 'local_area', 'Crystal River, Ozello, and surrounding inshore waters.', 'FL', 28.9025, -82.5926, 60),
  ('Homosassa', 'homosassa', null, 'local_area', 'Homosassa and surrounding Nature Coast waters.', 'FL', 28.7814, -82.6151, 70),
  ('Tampa Bay', 'tampa-bay', null, 'region', 'Tampa Bay inshore, nearshore, and family charter waters.', 'FL', 27.7634, -82.5437, 80),
  ('Panhandle', 'panhandle', null, 'region', 'Florida Panhandle charter waters.', 'FL', 30.4213, -87.2169, 90),
  ('Florida Keys', 'florida-keys', null, 'region', 'Florida Keys flats, reef, offshore, and backcountry waters.', 'FL', 24.7422, -81.3826, 100),
  ('Key West', 'key-west', null, 'port', 'Key West charter waters.', 'FL', 24.5551, -81.7800, 110)
on conflict (slug) do update set
  name = excluded.name,
  parent_region_id = excluded.parent_region_id,
  region_type = excluded.region_type,
  description = excluded.description,
  state = excluded.state,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  active = true,
  display_order = excluded.display_order,
  updated_at = now();

update public.regions child
set parent_region_id = parent.id
from (
  values
    ('florida-gulf-coast', 'florida'),
    ('big-bend', 'florida-gulf-coast'),
    ('cedar-key', 'big-bend'),
    ('steinhatchee', 'big-bend'),
    ('crystal-river', 'big-bend'),
    ('homosassa', 'big-bend'),
    ('tampa-bay', 'florida-gulf-coast'),
    ('panhandle', 'florida'),
    ('florida-keys', 'florida'),
    ('key-west', 'florida-keys')
) as hierarchy(child_slug, parent_slug)
join public.regions parent
  on parent.slug = hierarchy.parent_slug
where child.slug = hierarchy.child_slug;

insert into public.species (
  common_name,
  slug,
  scientific_name,
  category,
  description
)
values
  ('Redfish', 'redfish', 'Sciaenops ocellatus', 'fish', 'Also known as red drum; a core inshore charter species across Florida.'),
  ('Speckled Trout', 'speckled-trout', 'Cynoscion nebulosus', 'fish', 'Spotted seatrout, commonly targeted on grass flats and inshore waters.'),
  ('Black Drum', 'black-drum', 'Pogonias cromis', 'fish', 'A strong inshore drum species often documented on family trips.'),
  ('Flounder', 'flounder', null, 'fish', 'Flatfish commonly encountered in passes, channels, and backwater structure.'),
  ('Sheepshead', 'sheepshead', 'Archosargus probatocephalus', 'fish', 'Structure-oriented species popular around docks, pilings, and reefs.'),
  ('Snook', 'snook', 'Centropomus undecimalis', 'fish', 'Popular warm-water inshore species.'),
  ('Tarpon', 'tarpon', 'Megalops atlanticus', 'fish', 'Iconic sportfish found in seasonal Florida fisheries.'),
  ('Cobia', 'cobia', 'Rachycentron canadum', 'fish', 'Nearshore and offshore sportfish.'),
  ('Spanish Mackerel', 'spanish-mackerel', 'Scomberomorus maculatus', 'fish', 'Fast schooling fish common in nearshore and bay waters.'),
  ('Grouper', 'grouper', null, 'fish', 'Reef and offshore species group.'),
  ('Snapper', 'snapper', null, 'fish', 'Reef and nearshore species group.'),
  ('Shark', 'shark', null, 'fish', 'Shark species commonly encountered on Florida charters.'),
  ('Scallop', 'scallop', null, 'shellfish', 'Seasonal scalloping target in Florida Gulf Coast regions.')
on conflict (slug) do update set
  common_name = excluded.common_name,
  scientific_name = excluded.scientific_name,
  category = excluded.category,
  description = excluded.description,
  active = true,
  updated_at = now();

insert into public.region_species (region_id, species_id, display_order, seasonal_notes)
select regions.id, species.id, species_seed.display_order, species_seed.seasonal_notes
from public.regions
join (
  values
    ('big-bend', 'redfish', 10, 'Core inshore target.'),
    ('big-bend', 'speckled-trout', 20, 'Common grass-flat target.'),
    ('big-bend', 'black-drum', 30, 'Often documented on inshore trips.'),
    ('big-bend', 'sheepshead', 40, 'Common around structure.'),
    ('big-bend', 'scallop', 50, 'Seasonal Gulf Coast trip type.'),
    ('cedar-key', 'redfish', 10, 'Signature Cedar Key inshore target.'),
    ('cedar-key', 'speckled-trout', 20, 'Common local charter target.'),
    ('cedar-key', 'black-drum', 30, 'Common around oyster bars and structure.'),
    ('cedar-key', 'scallop', 40, 'Seasonal family-friendly charter focus.'),
    ('steinhatchee', 'speckled-trout', 10, 'Core flats target.'),
    ('steinhatchee', 'redfish', 20, 'Common inshore target.'),
    ('steinhatchee', 'scallop', 30, 'Seasonal local draw.'),
    ('crystal-river', 'redfish', 10, 'Core inshore target.'),
    ('crystal-river', 'speckled-trout', 20, 'Common flats target.'),
    ('crystal-river', 'snook', 30, 'Warm-water inshore target.'),
    ('homosassa', 'redfish', 10, 'Core inshore target.'),
    ('homosassa', 'speckled-trout', 20, 'Common flats target.'),
    ('homosassa', 'snook', 30, 'Warm-water inshore target.'),
    ('tampa-bay', 'snook', 10, 'Signature bay and mangrove target.'),
    ('tampa-bay', 'redfish', 20, 'Common inshore target.'),
    ('tampa-bay', 'speckled-trout', 30, 'Common flats target.'),
    ('tampa-bay', 'tarpon', 40, 'Seasonal trophy draw.'),
    ('panhandle', 'redfish', 10, 'Common inshore and bay target.'),
    ('panhandle', 'speckled-trout', 20, 'Common bay and grass-flat target.'),
    ('panhandle', 'flounder', 30, 'Common in passes and structure.'),
    ('florida-keys', 'tarpon', 10, 'Iconic Keys target.'),
    ('florida-keys', 'snapper', 20, 'Common reef and nearshore group.'),
    ('florida-keys', 'grouper', 30, 'Common reef and offshore group.'),
    ('key-west', 'tarpon', 10, 'Signature seasonal sportfish.'),
    ('key-west', 'snapper', 20, 'Common reef target.'),
    ('key-west', 'grouper', 30, 'Common reef and offshore target.')
) as species_seed(region_slug, species_slug, display_order, seasonal_notes)
  on regions.slug = species_seed.region_slug
join public.species
  on species.slug = species_seed.species_slug
on conflict (region_id, species_id) do update set
  display_order = excluded.display_order,
  seasonal_notes = excluded.seasonal_notes,
  updated_at = now();

update public.catch_entries
set species_id = species.id
from public.species
where catch_entries.species_id is null
  and lower(regexp_replace(catch_entries.species, '[^a-zA-Z0-9]+', '-', 'g')) = species.slug;

create index if not exists regions_parent_display_idx
  on public.regions (parent_region_id, display_order);

create index if not exists regions_active_display_idx
  on public.regions (active, display_order);

create index if not exists species_active_common_name_idx
  on public.species (active, common_name);

create index if not exists region_species_species_idx
  on public.region_species (species_id, display_order);

create index if not exists business_regions_region_idx
  on public.business_regions (region_id);

create index if not exists vessels_home_region_id_idx
  on public.vessels (home_region_id);

create index if not exists customers_default_region_id_idx
  on public.customers (default_region_id);

create index if not exists trips_region_id_idx
  on public.trips (region_id, trip_date desc);

create index if not exists catch_entries_species_id_idx
  on public.catch_entries (species_id);

create index if not exists catch_entries_region_id_idx
  on public.catch_entries (region_id);

drop trigger if exists set_regions_updated_at on public.regions;
create trigger set_regions_updated_at
before update on public.regions
for each row execute function public.set_updated_at();

drop trigger if exists set_species_updated_at on public.species;
create trigger set_species_updated_at
before update on public.species
for each row execute function public.set_updated_at();

drop trigger if exists set_region_species_updated_at on public.region_species;
create trigger set_region_species_updated_at
before update on public.region_species
for each row execute function public.set_updated_at();

alter table public.regions enable row level security;
alter table public.species enable row level security;
alter table public.region_species enable row level security;
alter table public.business_regions enable row level security;

drop policy if exists "Public can read active regions" on public.regions;
create policy "Public can read active regions"
on public.regions for select
to anon, authenticated
using (active = true);

drop policy if exists "Public can read active species" on public.species;
create policy "Public can read active species"
on public.species for select
to anon, authenticated
using (active = true);

drop policy if exists "Public can read region species" on public.region_species;
create policy "Public can read region species"
on public.region_species for select
to anon, authenticated
using (
  exists (
    select 1
    from public.regions
    where regions.id = region_species.region_id
      and regions.active = true
  )
  and exists (
    select 1
    from public.species
    where species.id = region_species.species_id
      and species.active = true
  )
);

drop policy if exists "Business members can read business regions" on public.business_regions;
create policy "Business members can read business regions"
on public.business_regions for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Business managers can write business regions" on public.business_regions;
create policy "Business managers can write business regions"
on public.business_regions for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));
