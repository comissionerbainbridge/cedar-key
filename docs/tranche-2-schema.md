# CatchLedger Tranche 2 Schema Notes

Migration:

- `supabase/migrations/20260501023000_create_catchledger_core_schema.sql`

Core tables:

- `profiles`
- `vessels`
- `customers`
- `trips`
- `media_assets`
- `generated_content`
- `tasks`

Ownership model:

- `profiles.id` is the authenticated user id.
- All other app tables include `user_id`.
- RLS policies restrict authenticated users to rows where `user_id = auth.uid()`.
- Composite foreign keys such as `(trip_id, user_id)` prevent a user-owned child row from pointing at another user's trip.

Storage posture:

- Bucket: `trip-media`
- Public: `false`
- Expected object path: `{userId}/{tripId}/{uuid}-{originalFilename}`
- Storage RLS policies allow access only when the first path segment matches `auth.uid()`.
- App code should display media with signed URLs, not public URLs.

Status/value types:

- `posting_status`: `not_started`, `generated`, `posted`, `skipped`
- `followup_status`: `none`, `due`, `completed`, `skipped`
- `media_type`: `image`, `video`
- `content_type`: `social_post`, `trip_recap`, `followup_message`
- `content_platform`: `facebook`, `instagram`, `general`, `sms`, `email`
- `content_status`: `generated`, `edited`, `copied`, `used`, `discarded`
- `task_type`: `post_trip`, `follow_up_customer`, `reuse_trip_proof`, `request_testimonial`
- `task_status`: `open`, `completed`, `snoozed`, `skipped`

Setup:

```powershell
.\.tools\node-v22.15.0-win-x64\npx.cmd supabase db push
```

After applying, verify the tables in Supabase Dashboard > Table Editor and confirm the `trip-media` bucket is private in Storage.

Applied remote verification:

- `supabase db push` applied migration `20260501023000`.
- `supabase migration list` showed the migration present locally and remotely.
- `supabase gen types typescript --linked --schema public` generated `supabase/database.types.ts` with all core tables and enum values.
- `supabase db lint --linked --schema public,storage --fail-on error` completed with no project-schema errors. It reported warnings in Supabase-owned `storage.search_by_timestamp`, which are outside CatchLedger code.
