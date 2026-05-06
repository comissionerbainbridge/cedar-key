do $$
begin
  alter type public.task_type add value if not exists 'launch_prep';
exception
  when duplicate_object then null;
end $$;

alter table public.booking_windows
  add column if not exists end_time time,
  add column if not exists label text;

alter table public.bookings
  add column if not exists angler_user_id uuid references auth.users(id) on delete set null,
  add column if not exists started_trip_id uuid references public.trips(id) on delete set null,
  add column if not exists start_trip_available_at timestamptz,
  add column if not exists noaa_station_id text,
  add column if not exists noaa_station_name text,
  add column if not exists sunrise_time timestamptz,
  add column if not exists sunset_time timestamptz,
  add column if not exists moon_phase text,
  add column if not exists moon_illumination_percent numeric,
  add column if not exists tide_summary_json jsonb,
  add column if not exists operability_summary_json jsonb;

alter table public.trips
  add column if not exists noaa_station_id text,
  add column if not exists noaa_station_name text,
  add column if not exists sunrise_time timestamptz,
  add column if not exists sunset_time timestamptz,
  add column if not exists moon_phase text,
  add column if not exists moon_illumination_percent numeric,
  add column if not exists tide_summary_json jsonb,
  add column if not exists operability_summary_json jsonb;

create table if not exists public.booking_blockoffs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  vessel_id uuid references public.vessels(id) on delete set null,
  captain_profile_id uuid references public.captain_profiles(id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_blockoffs_end_after_start check (ends_at > starts_at)
);

create table if not exists public.region_noaa_stations (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions(id) on delete cascade,
  station_id text not null,
  station_name text not null,
  latitude numeric,
  longitude numeric,
  is_default boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (region_id, station_id)
);

create table if not exists public.business_noaa_preferences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  region_noaa_station_id uuid references public.region_noaa_stations(id) on delete set null,
  station_id text,
  station_name text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id)
);

create index if not exists booking_windows_business_active_idx
  on public.booking_windows (business_id, active, weekday);

create index if not exists booking_blockoffs_business_range_idx
  on public.booking_blockoffs (business_id, starts_at, ends_at)
  where active = true;

create index if not exists bookings_business_start_idx
  on public.bookings (business_id, scheduled_start);

create index if not exists bookings_angler_user_start_idx
  on public.bookings (angler_user_id, scheduled_start)
  where angler_user_id is not null;

create index if not exists region_noaa_stations_region_idx
  on public.region_noaa_stations (region_id, active, is_default);

drop trigger if exists set_booking_blockoffs_updated_at on public.booking_blockoffs;
create trigger set_booking_blockoffs_updated_at
before update on public.booking_blockoffs
for each row execute function public.set_updated_at();

drop trigger if exists set_region_noaa_stations_updated_at on public.region_noaa_stations;
create trigger set_region_noaa_stations_updated_at
before update on public.region_noaa_stations
for each row execute function public.set_updated_at();

drop trigger if exists set_business_noaa_preferences_updated_at on public.business_noaa_preferences;
create trigger set_business_noaa_preferences_updated_at
before update on public.business_noaa_preferences
for each row execute function public.set_updated_at();

alter table public.booking_blockoffs enable row level security;
alter table public.region_noaa_stations enable row level security;
alter table public.business_noaa_preferences enable row level security;

drop policy if exists "Business members can read booking blockoffs" on public.booking_blockoffs;
create policy "Business members can read booking blockoffs"
on public.booking_blockoffs for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Public can read active booking blockoffs" on public.booking_blockoffs;
create policy "Public can read active booking blockoffs"
on public.booking_blockoffs for select
to anon, authenticated
using (active = true);

drop policy if exists "Business managers can write booking blockoffs" on public.booking_blockoffs;
create policy "Business managers can write booking blockoffs"
on public.booking_blockoffs for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

drop policy if exists "Public can read active region NOAA stations" on public.region_noaa_stations;
create policy "Public can read active region NOAA stations"
on public.region_noaa_stations for select
to anon, authenticated
using (active = true);

drop policy if exists "Business members can read NOAA preferences" on public.business_noaa_preferences;
create policy "Business members can read NOAA preferences"
on public.business_noaa_preferences for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Business managers can write NOAA preferences" on public.business_noaa_preferences;
create policy "Business managers can write NOAA preferences"
on public.business_noaa_preferences for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

drop policy if exists "Anglers can read own bookings" on public.bookings;
create policy "Anglers can read own bookings"
on public.bookings for select
to authenticated
using (angler_user_id = auth.uid());

insert into public.region_noaa_stations (
  region_id,
  station_id,
  station_name,
  latitude,
  longitude,
  is_default
)
select regions.id, stations.station_id, stations.station_name, stations.latitude, stations.longitude, stations.is_default
from public.regions
join (
  values
    ('cedar-key', '8727520', 'Cedar Key', 29.1350, -83.0317, true),
    ('cedar-key', '8727535', 'Shell Mound', 29.2000, -83.0667, false),
    ('big-bend', '8727577', 'Suwannee', 29.3333, -83.1449, false)
) as stations(region_slug, station_id, station_name, latitude, longitude, is_default)
  on regions.slug = stations.region_slug
on conflict (region_id, station_id) do update set
  station_name = excluded.station_name,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  is_default = excluded.is_default,
  active = true,
  updated_at = now();
