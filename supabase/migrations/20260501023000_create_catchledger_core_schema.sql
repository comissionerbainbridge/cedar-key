create extension if not exists "pgcrypto";

do $$
begin
  create type public.posting_status as enum ('not_started', 'generated', 'posted', 'skipped');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.followup_status as enum ('none', 'due', 'completed', 'skipped');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.media_type as enum ('image', 'video');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.content_type as enum ('social_post', 'trip_recap', 'followup_message');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.content_platform as enum ('facebook', 'instagram', 'general', 'sms', 'email');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.content_status as enum ('generated', 'edited', 'copied', 'used', 'discarded');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.task_type as enum ('post_trip', 'follow_up_customer', 'reuse_trip_proof', 'request_testimonial');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.task_status as enum ('open', 'completed', 'snoozed', 'skipped');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  captain_name text,
  business_name text,
  home_port text,
  phone text,
  website_url text,
  booking_url text,
  preferred_tone text,
  preferred_cta text,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_has_display_name check (
    nullif(trim(coalesce(captain_name, '')), '') is not null
    or nullif(trim(coalesce(business_name, '')), '') is not null
    or onboarding_completed_at is null
  )
);

create table if not exists public.vessels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  vessel_type text,
  max_passengers integer,
  draft text,
  purpose text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint vessels_name_not_blank check (length(trim(name)) > 0),
  constraint vessels_max_passengers_positive check (max_passengers is null or max_passengers > 0),
  unique (id, user_id)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_display_name_not_blank check (length(trim(display_name)) > 0),
  unique (id, user_id)
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vessel_id uuid not null,
  customer_id uuid,
  trip_date date not null,
  launch_location text not null,
  trip_type text not null,
  party_size integer,
  target_species text,
  actual_species text,
  success_summary text,
  notable_moments text,
  weather_notes text,
  water_notes text,
  tide_notes text,
  internal_notes text,
  departure_time time,
  return_time time,
  posting_status public.posting_status not null default 'not_started',
  followup_status public.followup_status not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_launch_location_not_blank check (length(trim(launch_location)) > 0),
  constraint trips_trip_type_not_blank check (length(trim(trip_type)) > 0),
  constraint trips_party_size_positive check (party_size is null or party_size > 0),
  unique (id, user_id),
  foreign key (vessel_id, user_id) references public.vessels(id, user_id) on delete restrict,
  foreign key (customer_id, user_id) references public.customers(id, user_id) on delete set null (customer_id)
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  storage_bucket text not null default 'trip-media',
  storage_path text not null,
  original_filename text not null,
  media_type public.media_type not null,
  content_type text,
  size_bytes bigint,
  width integer,
  height integer,
  duration_seconds numeric,
  is_hero boolean not null default false,
  is_best_shot boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_bucket_check check (storage_bucket = 'trip-media'),
  constraint media_assets_storage_path_not_blank check (length(trim(storage_path)) > 0),
  constraint media_assets_original_filename_not_blank check (length(trim(original_filename)) > 0),
  constraint media_assets_size_positive check (size_bytes is null or size_bytes > 0),
  unique (storage_bucket, storage_path),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create table if not exists public.generated_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  customer_id uuid,
  content_type public.content_type not null,
  platform public.content_platform not null default 'general',
  status public.content_status not null default 'generated',
  title text,
  body text not null,
  prompt_version text,
  generation_context jsonb not null default '{}'::jsonb,
  copied_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint generated_content_body_not_blank check (length(trim(body)) > 0),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade,
  foreign key (customer_id, user_id) references public.customers(id, user_id) on delete set null (customer_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid,
  customer_id uuid,
  task_type public.task_type not null,
  status public.task_status not null default 'open',
  title text not null,
  notes text,
  due_at timestamptz,
  snoozed_until timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_title_not_blank check (length(trim(title)) > 0),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade,
  foreign key (customer_id, user_id) references public.customers(id, user_id) on delete set null (customer_id)
);

create index if not exists profiles_onboarding_completed_at_idx
  on public.profiles (onboarding_completed_at);

create index if not exists vessels_user_id_idx
  on public.vessels (user_id);

create index if not exists vessels_user_active_idx
  on public.vessels (user_id, is_active);

create index if not exists customers_user_id_idx
  on public.customers (user_id);

create index if not exists customers_user_display_name_idx
  on public.customers (user_id, display_name);

create index if not exists trips_user_trip_date_idx
  on public.trips (user_id, trip_date desc);

create index if not exists trips_user_vessel_idx
  on public.trips (user_id, vessel_id);

create index if not exists trips_user_customer_idx
  on public.trips (user_id, customer_id);

create index if not exists trips_user_posting_status_idx
  on public.trips (user_id, posting_status);

create index if not exists media_assets_user_trip_idx
  on public.media_assets (user_id, trip_id);

create index if not exists media_assets_user_hero_idx
  on public.media_assets (user_id, is_hero)
  where is_hero = true;

create index if not exists media_assets_user_best_shot_idx
  on public.media_assets (user_id, is_best_shot)
  where is_best_shot = true;

create index if not exists generated_content_user_trip_idx
  on public.generated_content (user_id, trip_id);

create index if not exists generated_content_user_status_idx
  on public.generated_content (user_id, status);

create index if not exists tasks_user_status_due_idx
  on public.tasks (user_id, status, due_at);

create index if not exists tasks_user_trip_idx
  on public.tasks (user_id, trip_id);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_vessels_updated_at on public.vessels;
create trigger set_vessels_updated_at
before update on public.vessels
for each row execute function public.set_updated_at();

drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists set_trips_updated_at on public.trips;
create trigger set_trips_updated_at
before update on public.trips
for each row execute function public.set_updated_at();

drop trigger if exists set_media_assets_updated_at on public.media_assets;
create trigger set_media_assets_updated_at
before update on public.media_assets
for each row execute function public.set_updated_at();

drop trigger if exists set_generated_content_updated_at on public.generated_content;
create trigger set_generated_content_updated_at
before update on public.generated_content
for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.vessels enable row level security;
alter table public.customers enable row level security;
alter table public.trips enable row level security;
alter table public.media_assets enable row level security;
alter table public.generated_content enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Users can delete own profile" on public.profiles;
create policy "Users can delete own profile"
on public.profiles for delete
to authenticated
using (id = auth.uid());

drop policy if exists "Users can read own vessels" on public.vessels;
create policy "Users can read own vessels"
on public.vessels for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own vessels" on public.vessels;
create policy "Users can insert own vessels"
on public.vessels for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own vessels" on public.vessels;
create policy "Users can update own vessels"
on public.vessels for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own vessels" on public.vessels;
create policy "Users can delete own vessels"
on public.vessels for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own customers" on public.customers;
create policy "Users can read own customers"
on public.customers for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own customers" on public.customers;
create policy "Users can insert own customers"
on public.customers for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own customers" on public.customers;
create policy "Users can update own customers"
on public.customers for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own customers" on public.customers;
create policy "Users can delete own customers"
on public.customers for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own trips" on public.trips;
create policy "Users can read own trips"
on public.trips for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own trips" on public.trips;
create policy "Users can insert own trips"
on public.trips for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own trips" on public.trips;
create policy "Users can update own trips"
on public.trips for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own trips" on public.trips;
create policy "Users can delete own trips"
on public.trips for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own media assets" on public.media_assets;
create policy "Users can read own media assets"
on public.media_assets for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own media assets" on public.media_assets;
create policy "Users can insert own media assets"
on public.media_assets for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own media assets" on public.media_assets;
create policy "Users can update own media assets"
on public.media_assets for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own media assets" on public.media_assets;
create policy "Users can delete own media assets"
on public.media_assets for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own generated content" on public.generated_content;
create policy "Users can read own generated content"
on public.generated_content for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own generated content" on public.generated_content;
create policy "Users can insert own generated content"
on public.generated_content for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own generated content" on public.generated_content;
create policy "Users can update own generated content"
on public.generated_content for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own generated content" on public.generated_content;
create policy "Users can delete own generated content"
on public.generated_content for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own tasks" on public.tasks;
create policy "Users can read own tasks"
on public.tasks for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own tasks" on public.tasks;
create policy "Users can insert own tasks"
on public.tasks for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own tasks" on public.tasks;
create policy "Users can update own tasks"
on public.tasks for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own tasks" on public.tasks;
create policy "Users can delete own tasks"
on public.tasks for delete
to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'trip-media',
  'trip-media',
  false,
  104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read own trip media objects" on storage.objects;
create policy "Users can read own trip media objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'trip-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can upload own trip media objects" on storage.objects;
create policy "Users can upload own trip media objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'trip-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can update own trip media objects" on storage.objects;
create policy "Users can update own trip media objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'trip-media'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'trip-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can delete own trip media objects" on storage.objects;
create policy "Users can delete own trip media objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'trip-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);
