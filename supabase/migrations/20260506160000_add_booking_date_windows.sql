create table if not exists public.booking_date_windows (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  trip_offering_id uuid not null references public.trip_offerings(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  label text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_date_windows_end_after_start check (ends_at > starts_at)
);

create index if not exists booking_date_windows_business_range_idx
  on public.booking_date_windows (business_id, starts_at, ends_at)
  where active = true;

drop trigger if exists set_booking_date_windows_updated_at on public.booking_date_windows;
create trigger set_booking_date_windows_updated_at
before update on public.booking_date_windows
for each row execute function public.set_updated_at();

alter table public.booking_date_windows enable row level security;

drop policy if exists "Business members can read booking date windows" on public.booking_date_windows;
create policy "Business members can read booking date windows"
on public.booking_date_windows for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Public can read active booking date windows" on public.booking_date_windows;
create policy "Public can read active booking date windows"
on public.booking_date_windows for select
to anon, authenticated
using (active = true);

drop policy if exists "Business managers can write booking date windows" on public.booking_date_windows;
create policy "Business managers can write booking date windows"
on public.booking_date_windows for all
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));

update public.businesses
set primary_region_id = regions.id,
    updated_at = now()
from public.profiles
join public.regions
  on lower(regions.name) = lower(profiles.home_port)
where businesses.owner_user_id = profiles.id
  and businesses.primary_region_id is null
  and profiles.home_port is not null;
