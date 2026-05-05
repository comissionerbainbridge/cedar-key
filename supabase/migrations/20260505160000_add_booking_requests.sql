do $$
begin
  create type public.booking_status as enum (
    'requested',
    'confirmed',
    'cancelled',
    'completed',
    'no_show'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.trip_offerings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null,
  description text,
  duration_minutes integer not null,
  base_price numeric,
  max_guests integer,
  charter_type text,
  default_region_id uuid references public.regions(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trip_offerings_title_not_blank check (length(trim(title)) > 0),
  constraint trip_offerings_duration_positive check (duration_minutes > 0),
  constraint trip_offerings_base_price_positive check (base_price is null or base_price >= 0),
  constraint trip_offerings_max_guests_positive check (max_guests is null or max_guests > 0)
);

create table if not exists public.booking_windows (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  trip_offering_id uuid not null references public.trip_offerings(id) on delete cascade,
  weekday integer not null,
  start_time time not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_windows_weekday_check check (weekday between 0 and 6),
  unique (business_id, trip_offering_id, weekday, start_time)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  trip_offering_id uuid not null references public.trip_offerings(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  assigned_captain_profile_id uuid references public.captain_profiles(id) on delete set null,
  assigned_vessel_id uuid references public.vessels(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  party_size integer not null,
  status public.booking_status not null default 'requested',
  customer_notes text,
  captain_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_customer_name_not_blank check (length(trim(customer_name)) > 0),
  constraint bookings_customer_email_not_blank check (length(trim(customer_email)) > 0),
  constraint bookings_party_size_positive check (party_size > 0),
  constraint bookings_end_after_start check (scheduled_end > scheduled_start)
);

alter table public.trips
  add column if not exists booking_id uuid references public.bookings(id) on delete set null;

create index if not exists trip_offerings_business_active_idx
  on public.trip_offerings (business_id, active);

create index if not exists booking_windows_business_weekday_idx
  on public.booking_windows (business_id, weekday, active);

create index if not exists bookings_business_status_start_idx
  on public.bookings (business_id, status, scheduled_start);

create index if not exists bookings_customer_email_idx
  on public.bookings (customer_email);

create index if not exists trips_booking_id_idx
  on public.trips (booking_id);

drop trigger if exists set_trip_offerings_updated_at on public.trip_offerings;
create trigger set_trip_offerings_updated_at
before update on public.trip_offerings
for each row execute function public.set_updated_at();

drop trigger if exists set_booking_windows_updated_at on public.booking_windows;
create trigger set_booking_windows_updated_at
before update on public.booking_windows
for each row execute function public.set_updated_at();

drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

alter table public.trip_offerings enable row level security;
alter table public.booking_windows enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Public can read active businesses for booking" on public.businesses;
create policy "Public can read active businesses for booking"
on public.businesses for select
to anon, authenticated
using (active = true);

drop policy if exists "Public can read active trip offerings" on public.trip_offerings;
create policy "Public can read active trip offerings"
on public.trip_offerings for select
to anon, authenticated
using (active = true);

drop policy if exists "Business managers can write trip offerings" on public.trip_offerings;
create policy "Business managers can write trip offerings"
on public.trip_offerings for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

drop policy if exists "Public can read active booking windows" on public.booking_windows;
create policy "Public can read active booking windows"
on public.booking_windows for select
to anon, authenticated
using (
  active = true
  and exists (
    select 1
    from public.trip_offerings
    where trip_offerings.id = booking_windows.trip_offering_id
      and trip_offerings.active = true
  )
);

drop policy if exists "Business managers can write booking windows" on public.booking_windows;
create policy "Business managers can write booking windows"
on public.booking_windows for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

drop policy if exists "Anyone can request bookings" on public.bookings;
create policy "Anyone can request bookings"
on public.bookings for insert
to anon, authenticated
with check (status = 'requested');

drop policy if exists "Business members can read bookings" on public.bookings;
create policy "Business members can read bookings"
on public.bookings for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Business managers can update bookings" on public.bookings;
create policy "Business managers can update bookings"
on public.bookings for update
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));
