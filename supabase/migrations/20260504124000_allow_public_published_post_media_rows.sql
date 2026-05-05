drop policy if exists "Public can read media rows for published posts" on public.media_assets;
create policy "Public can read media rows for published posts"
on public.media_assets for select
to anon, authenticated
using (
  exists (
    select 1
    from public.published_posts
    where published_posts.media_asset_id = media_assets.id
      and published_posts.user_id = media_assets.user_id
      and published_posts.status = 'published'
  )
);
