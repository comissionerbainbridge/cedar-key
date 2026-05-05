do $$
begin
  create type public.content_asset_type as enum (
    'caption',
    'short_script',
    'reel_script',
    'youtube_short',
    'followup_message',
    'email',
    'sms'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.content_asset_platform as enum (
    'facebook',
    'instagram',
    'youtube',
    'tiktok',
    'email',
    'sms',
    'internal'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.content_asset_approval_status as enum (
    'draft',
    'approved',
    'rejected',
    'posted'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.content_assets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  source_trip_id uuid references public.trips(id) on delete set null,
  source_booking_id uuid references public.bookings(id) on delete set null,
  source_customer_id uuid references public.customers(id) on delete set null,
  generated_content_id uuid references public.generated_content(id) on delete set null,
  content_type public.content_asset_type not null,
  platform_target public.content_asset_platform not null default 'internal',
  generated_title text,
  generated_body text not null,
  selected_template text,
  selected_music_style text,
  selected_music_track_id text,
  approval_status public.content_asset_approval_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_assets_generated_body_not_blank check (length(trim(generated_body)) > 0)
);

insert into public.content_assets (
  business_id,
  source_trip_id,
  source_customer_id,
  generated_content_id,
  content_type,
  platform_target,
  generated_title,
  generated_body,
  selected_template,
  approval_status,
  created_at,
  updated_at
)
select
  generated_content.business_id,
  generated_content.trip_id,
  generated_content.customer_id,
  generated_content.id,
  case
    when generated_content.content_type = 'followup_message' then 'followup_message'::public.content_asset_type
    when generated_content.content_type = 'trip_recap' then 'short_script'::public.content_asset_type
    else 'caption'::public.content_asset_type
  end,
  case
    when generated_content.platform = 'facebook' then 'facebook'::public.content_asset_platform
    when generated_content.platform = 'instagram' then 'instagram'::public.content_asset_platform
    when generated_content.platform = 'email' then 'email'::public.content_asset_platform
    when generated_content.platform = 'sms' then 'sms'::public.content_asset_platform
    else 'internal'::public.content_asset_platform
  end,
  generated_content.title,
  generated_content.body,
  generated_content.content_type::text,
  case
    when generated_content.status in ('copied', 'used') then 'approved'::public.content_asset_approval_status
    else 'draft'::public.content_asset_approval_status
  end,
  generated_content.created_at,
  now()
from public.generated_content
where not exists (
  select 1
  from public.content_assets
  where content_assets.generated_content_id = generated_content.id
);

create index if not exists content_assets_business_status_idx
  on public.content_assets (business_id, approval_status, created_at desc);

create index if not exists content_assets_source_trip_idx
  on public.content_assets (source_trip_id, created_at desc);

create index if not exists content_assets_generated_content_idx
  on public.content_assets (generated_content_id);

drop trigger if exists set_content_assets_updated_at on public.content_assets;
create trigger set_content_assets_updated_at
before update on public.content_assets
for each row execute function public.set_updated_at();

alter table public.content_assets enable row level security;

drop policy if exists "Business members can read content assets" on public.content_assets;
create policy "Business members can read content assets"
on public.content_assets for select
to authenticated
using (
  business_id is not null
  and public.is_active_business_member(business_id)
);

drop policy if exists "Business members can insert content assets" on public.content_assets;
create policy "Business members can insert content assets"
on public.content_assets for insert
to authenticated
with check (
  business_id is not null
  and public.is_active_business_member(business_id)
);

drop policy if exists "Business managers can update content assets" on public.content_assets;
create policy "Business managers can update content assets"
on public.content_assets for update
to authenticated
using (
  business_id is not null
  and public.can_manage_business(business_id)
)
with check (
  business_id is not null
  and public.can_manage_business(business_id)
);
