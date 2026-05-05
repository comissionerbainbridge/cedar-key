insert into public.published_posts (
  user_id,
  generated_content_id,
  trip_id,
  media_asset_id,
  title,
  body,
  content_type,
  platform,
  status,
  published_at
)
select
  generated_content.user_id,
  generated_content.id,
  generated_content.trip_id,
  selected_media.id,
  generated_content.title,
  generated_content.body,
  generated_content.content_type,
  generated_content.platform,
  'published'::public.published_post_status,
  coalesce(generated_content.used_at, generated_content.created_at)
from public.generated_content
left join lateral (
  select media_assets.id
  from public.media_assets
  where media_assets.user_id = generated_content.user_id
    and media_assets.trip_id = generated_content.trip_id
    and media_assets.media_type = 'image'
  order by
    case
      when generated_content.platform = 'instagram' and media_assets.is_best_shot then 0
      when generated_content.platform = 'facebook' and media_assets.is_hero then 0
      when media_assets.is_best_shot then 1
      when media_assets.is_hero then 2
      else 3
    end,
    media_assets.created_at desc
  limit 1
) selected_media on true
where generated_content.generation_context ->> 'demo' = 'true'
  and generated_content.platform in ('facebook', 'instagram')
on conflict (generated_content_id)
do update set
  media_asset_id = excluded.media_asset_id,
  title = excluded.title,
  body = excluded.body,
  content_type = excluded.content_type,
  platform = excluded.platform,
  status = 'published',
  published_at = excluded.published_at,
  updated_at = now();
