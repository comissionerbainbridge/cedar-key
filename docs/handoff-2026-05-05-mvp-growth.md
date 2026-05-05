# CatchLedger MVP Growth Handoff - 2026-05-05

## Summary

This handoff captures the large MVP growth pass completed after the initial CatchLedger prototype was already working. The app now has a public landing page, business-first account bridge, region/species taxonomy, brand/content direction, lightweight booking requests, first mate contributors, verified catch proof scaffolding, content asset records, public discovery routes, and repo-local Supabase CLI tooling.

The working branch is `main`. The GitHub remote is active at `https://github.com/comissionerbainbridge/catchledger.git`. The repo was clean after the last push.

## Commits

- `fbaf824 CL-TOOLING-01 supabase cli setup`
- `5fccb3c CL-DISCOVERY-01 regional discovery`
- `f17fb35 CL-CONTENT-02 content assets`
- `b04ba4d CL-PROOF-01 verified catch history`
- `0f21f5e CL-CREW-01 first mate contributors`
- `40682c2 CL-BOOKING-01 booking requests`
- `fc937d6 CL-CONTENT-01 brand direction`
- `d03b748 CL-REGION-01 regions and species`
- `882f4d3 CL-ACCOUNT-02 business-aware app`
- `6ded2c2 CL-ACCOUNT-01 business identity bridge`
- `d15dcfd CL-WEB-01 public landing page`
- `a551c29 Initial CatchLedger baseline`

## Major Changes

### Public Web

- `/` is now a full public Old Florida Charter landing page.
- Auth routes remain `/sign-in` and `/sign-up`.
- Protected app routes still use `AppShell`.

### Business-First Account Foundation

- Added migrations for `businesses`, `business_members`, `captain_profiles`, and `business_captains`.
- Added nullable `business_id` compatibility columns across existing business-owned tables.
- Added `getActiveBusinessContext`, `ensureSoloBusinessForUser`, and business assignment helpers.
- Onboarding still feels solo-captain simple, but now creates business identity records when the schema exists.
- App shell/dashboard can show active business context.
- New writes are stamped with `business_id` where possible while preserving legacy `user_id` guards.

### Regions, Species, Discovery

- Added `regions`, `species`, `region_species`, and `business_regions`.
- Seeded starter Florida hierarchy and common charter species.
- Added public routes:
  - `/regions`
  - `/regions/[slug]`
  - `/species`
  - `/species/[slug]`
  - `/business/[slug]`
- Added `directory_listings` for unclaimed regional listings, with compliant claim-status fields and no Google scraping.

### Brand & Content Direction

- Added `business_content_profiles`.
- Settings/onboarding now collect:
  - brand personality
  - content goals
  - voiceover tone
  - music style
  - default music track
  - content boundaries
  - default CTA
- Content generation context now reads business-level content direction when available.
- No Suno, Remotion, or video generation was implemented.

### Booking MVP

- Added `trip_offerings`, `booking_windows`, and `bookings`.
- `/calendar` now includes booking request management, trip offerings, and weekly availability windows.
- Public booking request route added at `/book/[businessSlug]`.
- Booking completion can create a trip stub using the business owner user and first active vessel.
- No payments, SMS, waivers, refunds, coupons, or fleet scheduling.

### Crew Contributors

- Added `/crew` protected route.
- Added first mate invite/crew management UI.
- `business_members` now supports pending email invites through nullable `user_id` and invite fields.
- Current implementation creates/manage invite rows; full accept-invite account-linking flow is not built yet.

### Proof And Content Assets

- Added `badges` and `captain_badges` schema with seed badge examples.
- Public captain profile now labels the section as `Verified Catch History` and distinguishes photo/trip-log evidence.
- Added `content_assets` as the broader future-ready content model.
- Existing `generated_content` still powers current UI; new generated drafts mirror into `content_assets` when business context exists.

### Tooling

- Installed `supabase@^2.98.2` as a dev dependency.
- Added scripts:
  - `npm.cmd run supabase:status`
  - `npm.cmd run supabase:reset`
  - `npm.cmd run supabase:types`
- Regenerated `supabase/database.types.ts` from the linked remote project `sfkwumypcassidgwqhxt`.

## Verification

Each committed tranche was checked with:

- `npm.cmd run lint`
- `node node_modules/typescript/bin/tsc --noEmit`
- `npm.cmd run build`
- `npm.cmd run test:e2e`

The Playwright suite currently has one expected skipped test:

- `tests/e2e/capture-console.spec.ts`
- Reason: local demo auth path is not seeded for full browser login.

## Important Blockers And Caveats

- Docker Desktop is not installed/running. `npm.cmd run supabase:reset` fails because local Supabase requires Docker.
- Supabase migrations from this tranche have not been applied through a local reset.
- `supabase/database.types.ts` reflects the current linked remote schema at generation time, not necessarily the newest local migrations if those have not been pushed/applied remotely.
- Because generated types may lag the new tables, several new services intentionally use dynamic Supabase wrappers:
  - business context
  - taxonomy
  - content profiles
  - booking
  - crew
  - content assets
  - discovery
- Do not remove these wrappers until migrations are applied and `supabase/database.types.ts` is regenerated from the updated schema.
- Storage paths still start with `user_id`. Do not migrate storage layout until business-level storage policies are designed.
- RLS needs real smoke testing after migrations are applied, especially owner/admin/captain/first_mate/anon cases.
- `npm audit` reports 2 moderate issues through `next`/`postcss`; `npm audit fix --force` suggests a breaking downgrade and was not run.

## Recommended Next Work

1. Install Docker Desktop and run a true local Supabase reset.
2. Fix any migration failures in order, then regenerate `supabase/database.types.ts`.
3. Replace dynamic wrappers with generated typed Supabase access where practical.
4. Add RLS smoke tests for:
   - owner
   - admin
   - captain
   - first mate
   - customer
   - anonymous public discovery
5. Build the first mate invite acceptance/linking flow.
6. Improve booking MVP ergonomics:
   - edit/deactivate offerings
   - edit/deactivate windows
   - prevent duplicate trip stub creation on repeated completion
   - assign vessel/captain before marking completed
7. Add real public discovery polish now that the route scaffold exists.
8. Later, plan offline capture as its own IndexedDB/sync tranche.

## Working Assumptions

- CatchLedger remains centered on the loop: booking -> trip -> photos/notes/catches -> customer record -> content -> follow-up -> repeat booking.
- Booking is a feeder into the ledger, not the product center.
- Business owns the operation; captain identity is professional profile and role.
- First mates are free contributor accounts under a paid business subscription.
- Exact fishing locations stay private by default; public views use generalized regions.
- Generated content is draft-first and should never publish automatically.
