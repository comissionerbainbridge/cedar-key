# Tranche 8.5 - Structured Catch Log

## What was completed

- Added a `catch_entries` table for confirmed trip catch records.
- Added RLS policies for user-owned catch rows.
- Added `/trips/[tripId]/catch`.
- Added an **Enter catch** button on trip detail.
- Added multi-row catch entry with species dropdown, count, optional weight, optional gear/technique, and optional notes.
- Added saved catch display and delete behavior.
- Added catch summaries to trip detail.
- Added structured catch data to Ledger cards and Ledger species filtering.
- Added catch entries to generated content context.

## Files changed

- `supabase/migrations/20260501110000_create_catch_entries.sql`
- `supabase/database.types.ts`
- `src/app/trips/[tripId]/page.tsx`
- `src/app/trips/[tripId]/catch/page.tsx`
- `src/components/catch/catch-entry-form.tsx`
- `src/components/proof/proof-card.tsx`
- `src/lib/catch/actions.ts`
- `src/lib/catch/species.ts`
- `src/lib/content/content-generation-service.ts`
- `src/lib/proof/proof-library-service.ts`
- `src/lib/services/catch-entry-service.ts`

## Key implementation notes

- Captain-entered catch rows are treated as confirmed data.
- AI/photo inspection can suggest catch records later, but should not become the source of truth without captain confirmation.
- `catch_entries` rows are scoped by `user_id` and constrained to trips owned by the same user through a composite foreign key.
- Ledger species filtering now checks both older trip species text and structured catch species.

## Acceptance check

- User can open catch entry from trip detail: implemented.
- User can enter species counts: implemented.
- Weight is optional: implemented.
- Notes are optional: implemented.
- Gear/technique is optional: implemented.
- Catch data remains user-scoped: implemented through RLS and composite trip ownership.
- Catch data improves content/ledger usefulness: implemented.

## Caveats

- Species list is a practical starting list, not region-aware yet.
- Catch rows can be deleted but not edited inline yet. For MVP, delete and re-enter is acceptable.
- Weight is stored as a single optional estimate field. We can add length, kept/released, or verified-by-media later if pilot use shows it matters.
