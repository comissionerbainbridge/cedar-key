do $$
begin
  create type public.directory_source_type as enum (
    'manual',
    'website',
    'tourism_board',
    'chamber',
    'marina',
    'google_places',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.directory_claim_status as enum (
    'unclaimed',
    'claim_requested',
    'claimed',
    'rejected',
    'hidden'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.directory_visibility_status as enum (
    'visible',
    'hidden',
    'pending_review'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.directory_listings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  slug text not null unique,
  region_id uuid references public.regions(id) on delete set null,
  city text,
  state text,
  public_phone text,
  public_email text,
  public_website_url text,
  charter_types jsonb,
  source_type public.directory_source_type not null default 'manual',
  source_url text,
  external_place_id text,
  claim_status public.directory_claim_status not null default 'unclaimed',
  claimed_business_id uuid references public.businesses(id) on delete set null,
  visibility_status public.directory_visibility_status not null default 'visible',
  claimant_name text,
  claimant_email text,
  claimant_phone text,
  claimant_relationship text,
  claim_verification_notes text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint directory_listings_business_name_not_blank check (length(trim(business_name)) > 0),
  constraint directory_listings_slug_not_blank check (length(trim(slug)) > 0)
);

create index if not exists directory_listings_region_visible_idx
  on public.directory_listings (region_id, visibility_status, claim_status);

create index if not exists directory_listings_claim_status_idx
  on public.directory_listings (claim_status);

drop trigger if exists set_directory_listings_updated_at on public.directory_listings;
create trigger set_directory_listings_updated_at
before update on public.directory_listings
for each row execute function public.set_updated_at();

alter table public.directory_listings enable row level security;

drop policy if exists "Public can read visible directory listings" on public.directory_listings;
create policy "Public can read visible directory listings"
on public.directory_listings for select
to anon, authenticated
using (
  visibility_status = 'visible'
  and claim_status in ('unclaimed', 'claim_requested', 'claimed')
);

drop policy if exists "Authenticated users can request listing claims" on public.directory_listings;
create policy "Authenticated users can request listing claims"
on public.directory_listings for update
to authenticated
using (
  visibility_status = 'visible'
  and claim_status = 'unclaimed'
)
with check (
  visibility_status = 'visible'
  and claim_status = 'claim_requested'
);
