do $$
begin
  create type public.published_post_status as enum ('published', 'unpublished');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.published_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  generated_content_id uuid not null references public.generated_content(id) on delete cascade,
  trip_id uuid not null references public.trips(id) on delete cascade,
  media_asset_id uuid references public.media_assets(id) on delete set null,
  title text,
  body text not null,
  content_type public.content_type not null,
  platform public.content_platform not null default 'general',
  status public.published_post_status not null default 'published',
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_posts_body_not_blank check (length(trim(body)) > 0)
);

create unique index if not exists published_posts_generated_content_unique_idx
  on public.published_posts (generated_content_id);

create index if not exists published_posts_user_status_published_idx
  on public.published_posts (user_id, status, published_at desc);

create index if not exists published_posts_status_published_idx
  on public.published_posts (status, published_at desc);

create table if not exists public.captain_follows (
  id uuid primary key default gen_random_uuid(),
  follower_user_id uuid not null references auth.users(id) on delete cascade,
  captain_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint captain_follows_not_self check (follower_user_id <> captain_user_id)
);

create unique index if not exists captain_follows_unique_idx
  on public.captain_follows (follower_user_id, captain_user_id);

create index if not exists captain_follows_follower_idx
  on public.captain_follows (follower_user_id, created_at desc);

create index if not exists captain_follows_captain_idx
  on public.captain_follows (captain_user_id, created_at desc);

drop trigger if exists set_published_posts_updated_at on public.published_posts;
create trigger set_published_posts_updated_at
before update on public.published_posts
for each row execute function public.set_updated_at();

alter table public.published_posts enable row level security;
alter table public.captain_follows enable row level security;

drop policy if exists "Public can read published posts" on public.published_posts;
create policy "Public can read published posts"
on public.published_posts for select
to anon, authenticated
using (status = 'published');

drop policy if exists "Users can insert own published posts" on public.published_posts;
create policy "Users can insert own published posts"
on public.published_posts for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own published posts" on public.published_posts;
create policy "Users can update own published posts"
on public.published_posts for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Users can delete own published posts" on public.published_posts;
create policy "Users can delete own published posts"
on public.published_posts for delete
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read follows involving them" on public.captain_follows;
create policy "Users can read follows involving them"
on public.captain_follows for select
to authenticated
using (follower_user_id = auth.uid() or captain_user_id = auth.uid());

drop policy if exists "Users can follow captains" on public.captain_follows;
create policy "Users can follow captains"
on public.captain_follows for insert
to authenticated
with check (follower_user_id = auth.uid());

drop policy if exists "Users can unfollow captains" on public.captain_follows;
create policy "Users can unfollow captains"
on public.captain_follows for delete
to authenticated
using (follower_user_id = auth.uid());

drop policy if exists "Public can read media objects for published posts" on storage.objects;
create policy "Public can read media objects for published posts"
on storage.objects for select
to anon, authenticated
using (
  bucket_id = 'trip-media'
  and exists (
    select 1
    from public.media_assets
    join public.published_posts
      on published_posts.media_asset_id = media_assets.id
      and published_posts.user_id = media_assets.user_id
      and published_posts.status = 'published'
    where media_assets.storage_bucket = storage.objects.bucket_id
      and media_assets.storage_path = storage.objects.name
  )
);

create or replace function public.get_public_captain_directory()
returns table (
  id uuid,
  captain_name text,
  business_name text,
  home_port text,
  profile_highlight text,
  booking_url text,
  website_url text,
  profile_photo_storage_bucket text,
  profile_photo_storage_path text,
  profile_photo_original_filename text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    profiles.id,
    profiles.captain_name,
    profiles.business_name,
    profiles.home_port,
    profiles.profile_highlight,
    profiles.booking_url,
    profiles.website_url,
    profiles.profile_photo_storage_bucket,
    profiles.profile_photo_storage_path,
    profiles.profile_photo_original_filename
  from public.profiles
  where profiles.onboarding_completed_at is not null
  order by coalesce(profiles.business_name, profiles.captain_name, profiles.id::text);
$$;

grant execute on function public.get_public_captain_directory() to anon, authenticated;
