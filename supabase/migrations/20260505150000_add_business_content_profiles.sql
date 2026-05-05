create table if not exists public.business_content_profiles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  brand_personality text[] not null default '{}',
  content_goals text[] not null default '{}',
  voiceover_tone text,
  music_style text,
  default_music_track text,
  content_boundaries text[] not null default '{}',
  default_call_to_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id)
);

insert into public.business_content_profiles (
  business_id,
  voiceover_tone,
  default_call_to_action,
  created_at,
  updated_at
)
select
  businesses.id,
  profiles.preferred_tone,
  profiles.preferred_cta,
  now(),
  now()
from public.businesses
join public.profiles
  on profiles.id = businesses.owner_user_id
where profiles.preferred_tone is not null
  or profiles.preferred_cta is not null
on conflict (business_id) do update set
  voiceover_tone = coalesce(excluded.voiceover_tone, public.business_content_profiles.voiceover_tone),
  default_call_to_action = coalesce(
    excluded.default_call_to_action,
    public.business_content_profiles.default_call_to_action
  ),
  updated_at = now();

create index if not exists business_content_profiles_business_id_idx
  on public.business_content_profiles (business_id);

drop trigger if exists set_business_content_profiles_updated_at on public.business_content_profiles;
create trigger set_business_content_profiles_updated_at
before update on public.business_content_profiles
for each row execute function public.set_updated_at();

alter table public.business_content_profiles enable row level security;

drop policy if exists "Business members can read content profiles" on public.business_content_profiles;
create policy "Business members can read content profiles"
on public.business_content_profiles for select
to authenticated
using (public.is_active_business_member(business_id));

drop policy if exists "Business managers can insert content profiles" on public.business_content_profiles;
create policy "Business managers can insert content profiles"
on public.business_content_profiles for insert
to authenticated
with check (public.can_manage_business(business_id));

drop policy if exists "Business managers can update content profiles" on public.business_content_profiles;
create policy "Business managers can update content profiles"
on public.business_content_profiles for update
to authenticated
using (public.can_manage_business(business_id))
with check (public.can_manage_business(business_id));
