# Supabase Storage Egress Runbook

Supabase egress is organization-level by default in the usage dashboard. When
egress spikes, first switch the usage filter from **All projects** to one
project at a time. If the chart says **Storage Egress**, inspect Storage object
requests before changing database or API code.

## Logs Explorer Query

Run this in the Supabase project that shows the Storage spike:

```sql
select
  request.method as http_verb,
  request.path as filepath,
  (responseHeaders.cf_cache_status = 'HIT') as cached,
  count(*) as num_requests
from
  edge_logs
  cross join unnest(metadata) as metadata
  cross join unnest(metadata.request) as request
  cross join unnest(metadata.response) as response
  cross join unnest(response.headers) as responseHeaders
where
  (path like '%storage/v1/object/%' or path like '%storage/v1/render/%')
  and request.method = 'GET'
group by 1, 2, 3
order by num_requests desc
limit 100;
```

The expected high-risk buckets for CatchLedger are:

- `trip-media`
- `vessel-photos`
- `profile-photos`

## Containment Rules

- Do not rerun `npm run demo:media` or `npm run demo:reseed` unless you need
  fresh demo media.
- Do not repeatedly refresh public profile, proof library, or dashboard pages
  while the project is over quota.
- Prefer thumbnail previews in lists and cards. Full-resolution media should be
  reserved for explicit detail or download actions.

## Thumbnail Backfill

New image uploads now create `.thumb.webp` derivatives next to the original
object. Existing objects need one backfill:

```bash
npm run storage:backfill-thumbnails
```

Required local environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```

The backfill downloads each original image once, writes a 640px WebP thumbnail,
and skips existing thumbnails. It does not delete original media.
