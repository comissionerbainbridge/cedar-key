# Tranche 8 - Proof Library

## What was completed

- Added a protected `/proof-library` route.
- Added filterable proof queries for previous trips.
- Added proof cards with private signed media previews.
- Added filters for date range, trip type, vessel, species, posted status, crew photo, and generated drafts.
- Added open and reuse shortcuts back into the trip detail/content workflow.

## Files changed

- `middleware.ts`
- `src/app/dashboard/layout.tsx`
- `src/app/trips/layout.tsx`
- `src/app/reminders/layout.tsx`
- `src/app/proof-library/layout.tsx`
- `src/app/proof-library/page.tsx`
- `src/components/proof/proof-card.tsx`
- `src/components/proof/proof-filters.tsx`
- `src/lib/proof/proof-library-service.ts`
- `docs/tranche-8-proof-library.md`

## Key implementation notes

- Proof library results are still scoped by `user_id` on every query.
- Media previews use Supabase signed URLs from the private `trip-media` bucket.
- The proof cards prefer the crew photo flag, then fall back to the first image for the trip.
- The reuse shortcut currently sends the captain back to the generated content section on the trip detail page. No public profile, public proof widget, or customer-facing social layer was added in this tranche.

## Acceptance criteria check

- User can retrieve prior trips as proof assets: implemented.
- Filtering works across key trip/proof fields: implemented.
- Hero/crew media displays via signed URL flow: implemented.
- User can open old trip from proof library: implemented.
- Reuse path is visible and sensible: implemented.

## Caveats

- The proof query uses a simple MVP query shape and a few per-trip lookups. That is fine for pilot volume, but we should optimize if a captain has hundreds or thousands of trips.
- Database column names still use `is_hero` and `is_best_shot`; the UI labels are now Crew and Best catch.

## Recommended next tranche

Proceed to Tranche 9: dashboard polish and pilot readiness.
