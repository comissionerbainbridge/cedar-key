# CatchLedger Demo Gap Report

Tranche: CL-DEMO-06  
Date: 2026-05-02

## What Was Verified

- `node node_modules/typescript/bin/tsc --noEmit` passes.
- `npm run lint` passes.
- `npm run build` passes.
- Demo seed executed against the linked Supabase project.
- Demo media upload executed against the linked Supabase project.
- Local production server returned `200` for a seeded public captain page.
- Public captain page HTML included the seeded business name, vessel name, catch-record section, and signed profile image reference.

## Demo Population Summary

The hosted Supabase project now contains:

- 5 fictional demo captain auth users.
- 5 completed captain profiles.
- 5 primary vessels.
- 50 customers.
- 15 trips.
- 30 trip media records.
- 5 vessel photos.
- 5 captain profile photos.
- Structured catch records for each trip.
- Captain's Log notes for each trip.
- Trip condition records for each trip.
- Prompt responses for each trip.
- Generated content drafts for each trip.
- Task/reminder records connected to trips and customers.
- Photo metadata for generated trip media.

## Low-Risk Fixes Made During Walkthrough

### Captain Profile Photos

Issue:

Public captain profile pages needed a stronger social-facing identity, but the profile schema did not have a portrait field.

Fix:

Added profile photo storage fields to `profiles`, a private `profile-photos` bucket with owner policies and public read policy for profile display, updated `get_public_captain_profile`, signed URL service handling, public profile header display, and demo upload support.

Files:

- `supabase/migrations/20260502230000_add_profile_photo_fields.sql`
- `src/lib/public-profile/public-profile-service.ts`
- `src/app/captains/[captainId]/page.tsx`
- `scripts/demo/upload-media.ts`

## Product Gaps Revealed

### 1. Trips Need Multi-Guest Support

The demo world naturally has families and groups, but the current `trips` table supports only one `customer_id`.

Current workaround:

The seed stores one primary customer and writes the guest list into internal notes.

Recommended fix:

Add a `trip_customers` or `trip_guests` join table with role labels such as primary contact, guest, child, payer, and photo permission status.

### 2. Catch Photo Linking Needs UI

The schema supports `catch_entries.photo_ids`, and the demo seed links trophy catches to best-catch media. The app does not yet give captains an easy way to attach an existing trip photo to a catch row.

Recommended fix:

On `/trips/[tripId]/catch`, allow selecting one or more existing trip media items for each catch entry.

### 3. Public Content Feed Is Still Under-Modeled

Generated content exists, and public profiles now have catch proof, vessels, and credentials. There is not yet a clear model for "this generated post is published on the CatchLedger public profile."

Recommended fix:

Add a lightweight public post/feed model or explicit fields on `generated_content` such as `is_public`, `published_at`, `public_title`, and `media_asset_ids`.

### 4. Reviews And Testimonials Are Missing

The demo uses reminders and customer notes to imply review/testimonial workflow. There is no structured testimonial/review table.

Recommended fix:

Add `testimonials` with customer association, trip association, approval status, quote, display name, and public/private visibility.

### 5. Demo Images Are Useful But Not Photoreal

The current media layer generates deterministic PNG cards from the manifest. They are consistent and storage-backed, but they are not photoreal charter photos.

Recommended fix:

Use the saved prompts in `demo/content/demo-world.ts` to generate photoreal replacement images, then keep the same asset keys and rerun `demo:media`.

### 6. Future Tackle Box Data Is Not Yet Visible

The schema supports regional insights, gear inventory, field test episodes, and giveaways, but the current UI mostly treats those as planned pages.

Recommended fix:

Seed and display small "planned/demo" records only after the core captain workflow stays polished with the full demo data.

## Remaining Sparse Areas

- Tackle Box pages remain roadmap-style pages.
- Sailor Talk does not yet show seeded article/insight cards.
- Itinerary still has limited booking/planning semantics because booking is intentionally not a v1 core feature.
- Settings does not yet expose profile photo upload for real captains.
- Customer pages can show trip/media history, but they do not yet distinguish primary customer vs other trip guests.

## Recommended Next Improvements

1. Add `trip_customers` for multi-guest trips.
2. Add catch-photo attachment UI.
3. Add public CatchLedger profile feed posts generated from approved content.
4. Add testimonial/review request workflow.
5. Replace generated PNG cards with photoreal demo images using the existing prompt manifest.
6. Add a small seeded Sailor Talk/Regional Insight preview once public/private data rules are clearer.
