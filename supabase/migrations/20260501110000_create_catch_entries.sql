create table if not exists public.catch_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  species text not null,
  quantity integer not null,
  estimated_weight numeric,
  gear_or_technique text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint catch_entries_species_not_blank check (length(trim(species)) > 0),
  constraint catch_entries_quantity_positive check (quantity > 0),
  constraint catch_entries_estimated_weight_positive check (
    estimated_weight is null or estimated_weight > 0
  ),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create index if not exists catch_entries_user_trip_idx
  on public.catch_entries (user_id, trip_id);

create index if not exists catch_entries_user_species_idx
  on public.catch_entries (user_id, species);

drop trigger if exists set_catch_entries_updated_at on public.catch_entries;
create trigger set_catch_entries_updated_at
before update on public.catch_entries
for each row execute function public.set_updated_at();

alter table public.catch_entries enable row level security;

drop policy if exists "Users can read own catch entries" on public.catch_entries;
create policy "Users can read own catch entries"
on public.catch_entries for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own catch entries" on public.catch_entries;
create policy "Users can insert own catch entries"
on public.catch_entries for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own catch entries" on public.catch_entries;
create policy "Users can update own catch entries"
on public.catch_entries for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own catch entries" on public.catch_entries;
create policy "Users can delete own catch entries"
on public.catch_entries for delete
to authenticated
using (user_id = auth.uid());
