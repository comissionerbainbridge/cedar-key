# CatchLedger Tranche 5 Media Notes

Implemented:

- `mediaService` storage path generation and media asset queries.
- Upload server action for trip media.
- Private Supabase Storage bucket usage: `trip-media`.
- Required storage path format: `{userId}/{tripId}/{uuid}-{originalFilename}`.
- `media_assets` persistence.
- Signed URL retrieval for gallery display.
- Trip detail upload form and gallery.
- Multi-file selection in a single upload action.
- Mark-as-crew behavior, stored in the current `is_hero` column for now.
- Mark-as-best-catch behavior, stored in the current `is_best_shot` column for now.
- Delete flow for media object plus database row.

Security posture:

- Uploads verify the trip belongs to the authenticated user before writing storage.
- Media records are inserted with the authenticated `user_id`.
- Storage remains private; the UI renders temporary signed URLs.
- Storage RLS from Tranche 2 limits object access by the first path segment matching `auth.uid()`.

Caveats:

- Image dimensions and video duration are not extracted yet.
- Signed URLs are generated for one hour.
- Server Action upload payloads are capped at `110mb` in `next.config.ts`.
- Browser/manual testing is required for actual file upload because it depends on a signed-in browser session and selected local files.
