# CatchLedger Project Handoff

Last updated: 2026-05-01

## Product Direction

CatchLedger v1 is a phone-first web app for charter captains. The core workflow is:

1. Log a trip.
2. Attach proof media.
3. Mark Crew and Best catch media.
4. Generate a ready-to-use content package.
5. Copy/share/edit/regenerate/delete drafts.
6. Track follow-up work.
7. Reuse old trips from a private proof library.
8. Enter structured catch counts for confirmed trip records.
9. Build lightweight customer memory from trip history.
10. Use the dashboard to surface current work and pilot readiness.
11. Maintain shared protected navigation and settings from one shell.

The product promise remains narrow: catch fish, create content, book. It is not a booking platform, FareHarbor replacement, full CRM, public customer portal, analytics suite, or social auto-publishing product.

Future vision includes public captain profiles, feeds, badges, verified catch proof, and customer/sponsor competition mechanics, but those are intentionally out of v1 scope for now.

## Current Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase Postgres
- Supabase Storage
- Supabase CLI linked to hosted project
- Vercel-ready posture

Local dev command:

```powershell
.\.tools\node-v22.15.0-win-x64\npm.cmd run dev
```

Local app URL:

```text
http://localhost:3000
```

Production app URL:

```text
https://catchledger.vercel.app
```

Vercel project:

```text
project: catchledger
org/team: comissionerbainbridge-3062s-projects
project id: prj_tf4nta4eU31M8OknjcV2LVafmHYn
```

## Supabase State

Project:

```text
name: catchledger
project ref: sfkwumypcassidgwqhxt
region: East US (Ohio)
```

Migration applied:

```text
20260501023000_create_catchledger_core_schema.sql
```

Tables:

- `catch_entries`
- `profiles`
- `vessels`
- `customers`
- `trips`
- `media_assets`
- `generated_content`
- `tasks`

Storage:

- Bucket: `trip-media`
- Private: yes
- Path rule: `{userId}/{tripId}/{uuid}-{originalFilename}`
- Media renders through signed URLs.

Secrets:

- `.env.local` exists locally and is gitignored.
- Do not commit API keys or Supabase service-role keys.
- Vercel production environment variables have been added for Supabase URL, Supabase anon key, site URL, and mock AI provider.
- Current AI mode is mock:

```env
AI_PROVIDER=mock
```

Future OpenAI shape:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

## Completed Tranches

### Tranche 1 - Project Scaffolding and Auth

Implemented:

- Next.js app scaffold
- Supabase browser/server clients
- Sign up
- Sign in
- Sign out
- Forgot password page
- Auth callback route
- Protected dashboard
- Environment docs

Manual verification:

- User created an account.
- Email verification worked.
- User signed in successfully.
- Authenticated dashboard access worked.

### Tranche 2 - Database Schema, RLS, and Storage Posture

Implemented:

- Core schema migration
- Enums/status values
- Indexes
- `updated_at` trigger function and table triggers
- RLS policies on app tables
- Private `trip-media` bucket and storage policies
- Generated Supabase TypeScript types

Verification:

- `supabase db push` applied migration.
- `supabase migration list` showed local and remote match.
- `supabase gen types typescript --linked --schema public` confirmed remote schema.
- `supabase db lint --linked --schema public,storage --fail-on error` had no CatchLedger schema errors.

### Tranche 3 - Onboarding, Profile, and First Vessel

Implemented:

- `/onboarding`
- Profile upsert
- Tone/CTA preferences
- First vessel create/update
- Onboarding completeness check
- Dashboard gate

Completeness rule:

- `profiles.onboarding_completed_at` is set.
- User has at least one active vessel.

Manual verification:

- User completed onboarding.
- User returned to dashboard.

### Tranche 4 - Trip CRUD

Implemented:

- `/trips`
- `/trips/new`
- `/trips/[tripId]`
- `/trips/[tripId]/edit`
- `tripService`
- `customerService`
- Trip create/update/list/detail
- Optional quick customer creation
- Basic list filters
- Dashboard recent trips preview

Manual verification:

- User created a trip and entered details.

### Tranche 5 - Media Upload and Trip Gallery

Implemented:

- `mediaService`
- Multi-file upload
- Private storage upload
- `media_assets` persistence
- Signed URL gallery
- Crew media flag, currently stored as `is_hero`
- Best catch media flag, currently stored as `is_best_shot`
- Delete media
- Raised Server Action upload body limit to `110mb`

Manual verification:

- User uploaded four photos.
- User deleted one.
- User marked one Crew.
- User marked one Best catch.

Important UX decision:

- Visible UI says Crew and Best catch.
- Database columns remain `is_hero` and `is_best_shot` for now to avoid an extra migration during MVP flow.

### Tranche 6 - AI Content Generation

Implemented:

- GPT-shaped content generation boundary
- Mock provider
- One-click "Generate all formats"
- Generated formats:
  - Facebook post
  - Instagram caption
  - Trip recap
  - Follow-up message
- `generated_content` persistence
- Draft cards on trip detail
- Suggested media displayed with drafts
- Copy action
- Edit/save
- Individual regenerate
- Individual delete
- Lightweight share links:
  - Facebook
  - Instagram
  - SMS
  - Email
- Trip `posting_status` set to `generated` after generation

Manual verification:

- Generated text displayed and looked acceptable as mock placeholder content.

Product decision:

- Share links are acceptable for v1.
- Auto-posting integrations are intentionally deferred.

### Tranche 7 - Tasks / Reminders

Implemented:

- `/reminders`
- `taskService`
- Manual task creation
- Complete task action
- Snooze task action
- Linked trip/customer context where available
- Idempotent post-trip task creation after content generation
- Dashboard open-reminders preview moved near the top

Manual verification:

- User reported reminders function and look good.

### Tranche 8 - Proof Library

Implemented:

- `/proof-library`
- Protected route and navigation link
- Filterable proof library query
- Filters for date range, trip type, vessel, species, posted status, crew photo, and generated drafts
- Proof cards with signed private media previews
- Open trip and reuse proof shortcuts

Verification:

- Lint passed.
- TypeScript no-emit passed.
- Production build passed.
- Unauthenticated `/proof-library` request redirects to `/sign-in`.

### Tranche 8.5 - Structured Catch Log

Implemented:

- `catch_entries` migration, indexes, trigger, and RLS policies
- `/trips/[tripId]/catch`
- **Enter catch** button on trip detail
- Multi-row species/count entry
- Optional weight, gear/technique, and notes
- Saved catch list with delete
- Trip detail catch summary
- Ledger cards and species filtering use structured catch rows
- Generated content context uses confirmed catch rows

Migration applied:

```text
20260501110000_create_catch_entries.sql
```

### Tranche 8.6 - Customer Memory

Implemented:

- `/customers`
- `/customers/[customerId]`
- Customer summary cards with trip count and last trip
- Direct customer creation from `/customers`
- Editable contact details and notes
- Linked trip history
- Structured catch history from linked trips
- Associated media history from linked trips using signed URLs
- Linked reminders/tasks
- Customers nav link
- Trip detail customer link

Product note:

- This is not a full CRM. It is a lightweight customer memory layer built from trips, catches, and reminders.

### Tranche 9 - Dashboard Polish and Pilot Readiness

Implemented:

- Useful dashboard stats
- Prominent open reminders
- Recent trips widget
- Recent ledger widget with signed media previews
- Better dashboard empty states and quick actions
- Light security/posture review

Verification:

- `npm run lint` passed.
- `tsc --noEmit` passed.
- `npm run build` passed.
- Unauthenticated `/dashboard` redirects to `/sign-in`.
- Secret scan found placeholders/docs/local config references only.
- Service-layer ownership scan confirmed app queries remain scoped by `user_id`.

### Shared Shell and Settings Cleanup

Implemented:

- Shared protected `AppShell`
- One auth/onboarding gate for dashboard, trips, ledger, customers, reminders, and settings
- Shared navigation with Settings
- `/settings`
- Business profile edit form
- Tone/CTA edit form
- Vessel edit/add forms
- Read-only account and AI mode panels

Verification:

- `npm run lint` passed.
- `npm run build` passed.
- `tsc --noEmit` passed.

### Mobile Smoke Test

Performed with Chrome DevTools Protocol mobile emulation at 390px width:

- `/sign-in`: no horizontal overflow.
- `/sign-up`: no horizontal overflow.
- `/forgot-password`: no horizontal overflow.
- `/dashboard` unauthenticated redirect: lands on `/sign-in` with no horizontal overflow.
- `/settings` unauthenticated redirect: lands on `/sign-in` with no horizontal overflow.

Fix applied:

- Added an explicit Next `viewport` export in `src/app/layout.tsx`.

Limitation:

- Authenticated mobile pages were not browser-tested because the browser automation bridge could not access the user's already-signed-in Chrome session.

### Vercel Deployment

Implemented:

- Created/linked Vercel project `catchledger`.
- Deployed production app.
- Added production environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SITE_URL=https://catchledger.vercel.app`
  - `AI_PROVIDER=mock`
- Redeployed after adding environment variables.

Production URL:

```text
https://catchledger.vercel.app
```

Remaining manual step:

- Supabase Auth URL configuration still needs to include the production site/callback URL.

## Current Navigation / UX Notes

Protected app header currently appears on dashboard, trips, proof library, customers, reminders, and settings pages with:

- CatchLedger logo to `/dashboard`
- Dashboard
- Trips
- Ledger
- Customers
- Reminders
- Settings
- New trip
- Sign out

Known UX cleanup later:

- A shared protected shell now exists. A phone-first bottom nav may still be useful after mobile testing.
- Some UI is workmanlike and intentionally not polished yet.
- Customers can be added directly from `/customers`, but there is no separate `/customers/new` route.
- Catch entries can be deleted but not edited inline.
- Vessel deletion/deactivation is not exposed in settings yet.
- Generated draft share/media package should eventually support watermarked media derivatives once a logo exists.
- Future public captain profiles, badges, feeds, and customer contests are strategically important but intentionally deferred until the private trip-to-proof workflow is stronger.

## Verification Commands Used

```powershell
.\.tools\node-v22.15.0-win-x64\npm.cmd run lint
.\.tools\node-v22.15.0-win-x64\node.exe .\node_modules\typescript\bin\tsc --noEmit
.\.tools\node-v22.15.0-win-x64\npm.cmd run build
```

These were passing after the most recent changes.

## Next Recommended Tranche

Pilot Flow Review or Shared App Shell Cleanup

Scope:

- Run the full phone-first pilot workflow with real data.
- Fix any workflow friction found during testing.
- Consider adding phone-first bottom navigation if the top nav feels crowded.
- Consider catch entry inline editing and vessel deactivation.

Do not add booking, payments, public profile/social features, contests, or unrelated integrations until the private workflow has been tested end to end.

## Files To Inspect First In A New Chat

- `src/app/trips/[tripId]/page.tsx`
- `src/components/content/generated-content-panel.tsx`
- `src/lib/content/actions.ts`
- `src/lib/content/content-generation-service.ts`
- `src/lib/services/generated-content-service.ts`
- `src/lib/services/trip-service.ts`
- `src/lib/services/media-service.ts`
- `supabase/migrations/20260501023000_create_catchledger_core_schema.sql`
- `supabase/migrations/20260501110000_create_catch_entries.sql`
- `src/app/trips/[tripId]/catch/page.tsx`
- `src/app/customers/page.tsx`
- `src/app/customers/[customerId]/page.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/settings/page.tsx`
- `src/components/app-shell.tsx`
- `src/lib/dashboard/dashboard-service.ts`
- `src/lib/settings/actions.ts`
- `src/lib/services/catch-entry-service.ts`
- `src/lib/services/customer-service.ts`
- `src/lib/proof/proof-library-service.ts`
- `docs/tranche-8-6-customer-memory.md`
- `docs/tranche-9-pilot-readiness.md`
- `docs/shared-shell-and-settings.md`
- `src/app/proof-library/page.tsx`
- `docs/tranche-8-proof-library.md`
- `docs/tranche-7-reminders.md`
- `docs/tranche-6-content-generation.md`
- `docs/tranche-5-media.md`
