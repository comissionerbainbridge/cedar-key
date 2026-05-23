drop policy if exists "Public can read thumbnail objects for published posts" on storage.objects;
create policy "Public can read thumbnail objects for published posts"
on storage.objects for select
to anon, authenticated
using (
  bucket_id = 'trip-media'
  and exists (
    select 1
    from public.published_posts
    join public.media_assets
      on media_assets.id = published_posts.media_asset_id
      and media_assets.user_id = published_posts.user_id
    where published_posts.status = 'published'
      and media_assets.storage_bucket = storage.objects.bucket_id
      and storage.objects.name =
        regexp_replace(media_assets.storage_path, '\.[^./]+$', '') || '.thumb.webp'
  )
);
