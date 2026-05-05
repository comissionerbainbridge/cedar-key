do $$
begin
  create type public.business_member_role as enum (
    'owner',
    'admin',
    'captain',
    'first_mate',
    'content_manager'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.business_member_status as enum (
    'invited',
    'active',
    'suspended',
    'removed',
    'declined',
    'expired'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.trip_contributor_role as enum (
    'owner',
    'admin',
    'captain',
    'first_mate',
    'content_manager',
    'customer',
    'system'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.business_captain_status as enum (
    'active',
    'inactive',
    'removed'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  logo_url text,
  cover_image_url text,
  description text,
  phone text,
  email text,
  website_url text,
  primary_region_id uuid,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint businesses_name_not_blank check (length(trim(name)) > 0),
  constraint businesses_slug_not_blank check (length(trim(slug)) > 0)
);

create table if not exists public.business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.business_member_role not null,
  status public.business_member_status not null default 'active',
  invited_by_user_id uuid references auth.users(id) on delete set null,
  invited_at timestamptz,
  accepted_at timestamptz,
  removed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, user_id, role)
);

create table if not exists public.captain_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  bio text,
  headshot_url text,
  years_experience integer,
  public_visibility boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint captain_profiles_display_name_not_blank check (length(trim(display_name)) > 0),
  constraint captain_profiles_years_experience_positive check (
    years_experience is null or years_experience >= 0
  )
);

create table if not exists public.business_captains (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  captain_profile_id uuid not null references public.captain_profiles(id) on delete cascade,
  status public.business_captain_status not null default 'active',
  primary_captain boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, captain_profile_id)
);

create unique index if not exists captain_profiles_user_id_unique_idx
  on public.captain_profiles (user_id);

create unique index if not exists businesses_owner_default_unique_idx
  on public.businesses (owner_user_id);

create index if not exists business_members_user_status_idx
  on public.business_members (user_id, status);

create index if not exists business_members_business_role_idx
  on public.business_members (business_id, role, status);

create index if not exists business_captains_business_status_idx
  on public.business_captains (business_id, status);

alter table public.vessels
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

alter table public.customers
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

alter table public.trips
  add column if not exists business_id uuid references public.businesses(id) on delete set null,
  add column if not exists captain_profile_id uuid references public.captain_profiles(id) on delete set null;

alter table public.media_assets
  add column if not exists business_id uuid references public.businesses(id) on delete set null,
  add column if not exists uploaded_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists uploaded_by_role_at_time public.trip_contributor_role,
  add column if not exists marketing_approved boolean not null default false,
  add column if not exists suggested_for_content boolean not null default false,
  add column if not exists privacy_warning text;

alter table public.generated_content
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

alter table public.tasks
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

alter table public.catch_entries
  add column if not exists business_id uuid references public.businesses(id) on delete set null,
  add column if not exists captain_profile_id uuid references public.captain_profiles(id) on delete set null;

alter table public.captain_logs
  add column if not exists business_id uuid references public.businesses(id) on delete set null,
  add column if not exists author_user_id uuid references auth.users(id) on delete set null,
  add column if not exists author_role_at_time public.trip_contributor_role;

alter table public.voice_notes
  add column if not exists business_id uuid references public.businesses(id) on delete set null,
  add column if not exists author_user_id uuid references auth.users(id) on delete set null,
  add column if not exists author_role_at_time public.trip_contributor_role;

alter table public.trip_conditions
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

alter table public.published_posts
  add column if not exists business_id uuid references public.businesses(id) on delete set null;

insert into public.businesses (
  owner_user_id,
  name,
  slug,
  phone,
  website_url,
  created_at,
  updated_at
)
select
  profiles.id,
  coalesce(nullif(trim(profiles.business_name), ''), nullif(trim(profiles.captain_name), ''), profiles.id::text),
  lower(
    regexp_replace(
      regexp_replace(
        coalesce(nullif(trim(profiles.business_name), ''), nullif(trim(profiles.captain_name), ''), 'captain'),
        '[^a-zA-Z0-9]+',
        '-',
        'g'
      ),
      '(^-|-$)',
      '',
      'g'
    )
  ) || '-' || left(profiles.id::text, 8),
  profiles.phone,
  profiles.website_url,
  profiles.created_at,
  now()
from public.profiles
where profiles.onboarding_completed_at is not null
on conflict (owner_user_id) do update set
  name = excluded.name,
  phone = excluded.phone,
  website_url = excluded.website_url,
  updated_at = now();

insert into public.business_members (
  business_id,
  user_id,
  role,
  status,
  accepted_at,
  created_at,
  updated_at
)
select
  businesses.id,
  businesses.owner_user_id,
  'owner',
  'active',
  now(),
  businesses.created_at,
  now()
from public.businesses
on conflict (business_id, user_id, role) do update set
  status = 'active',
  accepted_at = coalesce(public.business_members.accepted_at, excluded.accepted_at),
  updated_at = now();

insert into public.captain_profiles (
  user_id,
  display_name,
  bio,
  headshot_url,
  public_visibility,
  created_at,
  updated_at
)
select
  profiles.id,
  coalesce(nullif(trim(profiles.captain_name), ''), nullif(trim(profiles.business_name), ''), 'Captain'),
  profiles.profile_highlight,
  null,
  true,
  profiles.created_at,
  now()
from public.profiles
where profiles.onboarding_completed_at is not null
on conflict (user_id) do update set
  display_name = excluded.display_name,
  bio = excluded.bio,
  updated_at = now();

insert into public.business_captains (
  business_id,
  captain_profile_id,
  status,
  primary_captain,
  created_at,
  updated_at
)
select
  businesses.id,
  captain_profiles.id,
  'active',
  true,
  now(),
  now()
from public.businesses
join public.captain_profiles
  on captain_profiles.user_id = businesses.owner_user_id
on conflict (business_id, captain_profile_id) do update set
  status = 'active',
  primary_captain = true,
  updated_at = now();

update public.vessels
set business_id = businesses.id
from public.businesses
where vessels.business_id is null
  and vessels.user_id = businesses.owner_user_id;

update public.customers
set business_id = businesses.id
from public.businesses
where customers.business_id is null
  and customers.user_id = businesses.owner_user_id;

update public.trips
set
  business_id = businesses.id,
  captain_profile_id = captain_profiles.id
from public.businesses
left join public.captain_profiles
  on captain_profiles.user_id = businesses.owner_user_id
where trips.business_id is null
  and trips.user_id = businesses.owner_user_id;

update public.media_assets
set
  business_id = businesses.id,
  uploaded_by_user_id = coalesce(media_assets.uploaded_by_user_id, media_assets.user_id),
  uploaded_by_role_at_time = coalesce(media_assets.uploaded_by_role_at_time, 'owner')
from public.businesses
where media_assets.business_id is null
  and media_assets.user_id = businesses.owner_user_id;

update public.generated_content
set business_id = businesses.id
from public.businesses
where generated_content.business_id is null
  and generated_content.user_id = businesses.owner_user_id;

update public.tasks
set business_id = businesses.id
from public.businesses
where tasks.business_id is null
  and tasks.user_id = businesses.owner_user_id;

update public.catch_entries
set
  business_id = businesses.id,
  captain_profile_id = captain_profiles.id
from public.businesses
left join public.captain_profiles
  on captain_profiles.user_id = businesses.owner_user_id
where catch_entries.business_id is null
  and catch_entries.user_id = businesses.owner_user_id;

update public.captain_logs
set
  business_id = businesses.id,
  author_user_id = coalesce(captain_logs.author_user_id, captain_logs.user_id),
  author_role_at_time = coalesce(captain_logs.author_role_at_time, 'owner')
from public.businesses
where captain_logs.business_id is null
  and captain_logs.user_id = businesses.owner_user_id;

update public.voice_notes
set
  business_id = businesses.id,
  author_user_id = coalesce(voice_notes.author_user_id, voice_notes.user_id),
  author_role_at_time = coalesce(voice_notes.author_role_at_time, 'owner')
from public.businesses
where voice_notes.business_id is null
  and voice_notes.user_id = businesses.owner_user_id;

update public.trip_conditions
set business_id = businesses.id
from public.businesses
where trip_conditions.business_id is null
  and trip_conditions.user_id = businesses.owner_user_id;

update public.published_posts
set business_id = businesses.id
from public.businesses
where published_posts.business_id is null
  and published_posts.user_id = businesses.owner_user_id;

create index if not exists vessels_business_id_idx
  on public.vessels (business_id);

create index if not exists customers_business_id_idx
  on public.customers (business_id);

create index if not exists trips_business_id_idx
  on public.trips (business_id, trip_date desc);

create index if not exists media_assets_business_trip_idx
  on public.media_assets (business_id, trip_id);

create index if not exists generated_content_business_trip_idx
  on public.generated_content (business_id, trip_id);

create index if not exists tasks_business_status_due_idx
  on public.tasks (business_id, status, due_at);

create index if not exists catch_entries_business_trip_idx
  on public.catch_entries (business_id, trip_id);

create index if not exists captain_logs_business_trip_idx
  on public.captain_logs (business_id, trip_id);

create index if not exists voice_notes_business_trip_idx
  on public.voice_notes (business_id, trip_id);

create index if not exists trip_conditions_business_trip_idx
  on public.trip_conditions (business_id, trip_id);

create index if not exists published_posts_business_status_idx
  on public.published_posts (business_id, status, published_at desc);

drop trigger if exists set_businesses_updated_at on public.businesses;
create trigger set_businesses_updated_at
before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists set_business_members_updated_at on public.business_members;
create trigger set_business_members_updated_at
before update on public.business_members
for each row execute function public.set_updated_at();

drop trigger if exists set_captain_profiles_updated_at on public.captain_profiles;
create trigger set_captain_profiles_updated_at
before update on public.captain_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_business_captains_updated_at on public.business_captains;
create trigger set_business_captains_updated_at
before update on public.business_captains
for each row execute function public.set_updated_at();

alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.captain_profiles enable row level security;
alter table public.business_captains enable row level security;

create or replace function public.is_active_business_member(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.business_members
    where business_members.business_id = target_business_id
      and business_members.user_id = auth.uid()
      and business_members.status = 'active'
  );
$$;

create or replace function public.can_manage_business(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.business_members
    where business_members.business_id = target_business_id
      and business_members.user_id = auth.uid()
      and business_members.status = 'active'
      and business_members.role in ('owner', 'admin')
  );
$$;

create or replace function public.owns_business(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.businesses
    where businesses.id = target_business_id
      and businesses.owner_user_id = auth.uid()
  );
$$;

drop policy if exists "Business members can read active businesses" on public.businesses;
create policy "Business members can read active businesses"
on public.businesses for select
to authenticated
using (owner_user_id = auth.uid() or public.is_active_business_member(id));

drop policy if exists "Business owners can insert own businesses" on public.businesses;
create policy "Business owners can insert own businesses"
on public.businesses for insert
to authenticated
with check (owner_user_id = auth.uid());

drop policy if exists "Business owners and admins can update businesses" on public.businesses;
create policy "Business owners and admins can update businesses"
on public.businesses for update
to authenticated
using (owner_user_id = auth.uid() or public.can_manage_business(id))
with check (owner_user_id = auth.uid() or public.can_manage_business(id));

drop policy if exists "Users can read memberships involving them" on public.business_members;
create policy "Users can read memberships involving them"
on public.business_members for select
to authenticated
using (user_id = auth.uid() or public.can_manage_business(business_id));

drop policy if exists "Business owners can insert memberships" on public.business_members;
create policy "Business owners can insert memberships"
on public.business_members for insert
to authenticated
with check (public.owns_business(business_id) or public.can_manage_business(business_id));

drop policy if exists "Business owners and admins can update memberships" on public.business_members;
create policy "Business owners and admins can update memberships"
on public.business_members for update
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

drop policy if exists "Public can read visible captain profiles" on public.captain_profiles;
create policy "Public can read visible captain profiles"
on public.captain_profiles for select
to anon, authenticated
using (public_visibility = true);

drop policy if exists "Users can insert own captain profile" on public.captain_profiles;
create policy "Users can insert own captain profile"
on public.captain_profiles for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own captain profile" on public.captain_profiles;
create policy "Users can update own captain profile"
on public.captain_profiles for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Members can read business captain links" on public.business_captains;
create policy "Members can read business captain links"
on public.business_captains for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Business owners and admins can insert captain links" on public.business_captains;
create policy "Business owners and admins can insert captain links"
on public.business_captains for insert
to authenticated
with check (public.can_manage_business(business_id));

drop policy if exists "Business owners and admins can update captain links" on public.business_captains;
create policy "Business owners and admins can update captain links"
on public.business_captains for update
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));
