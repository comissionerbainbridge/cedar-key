# CatchLedger Demo Seeding Plan

Tranche: CL-DEMO-01  
Status: Completed audit plan  
Date: 2026-05-02

## Goal

Create a rich, repeatable demo environment that makes CatchLedger feel like it has been actively used by five real charter captains. The demo data should expose product gaps, awkward empty states, relationship assumptions, and UI issues that are hard to see when the app is empty.

## Current App Map

### Core Product Entities

| Entity | Current support | Demo use |
| --- | --- | --- |
| Auth users | Supabase Auth users own all private app records | Create five deterministic demo captain accounts |
| Profiles | Captain/business details, home port, phone, website, booking link, preferred tone/CTA, profile highlight, credentials | Fully populate business identity, voice, credentials, public profile copy |
| Vessels | One or more vessels per user, type, passenger count, draft in inches, purpose, feature list, photo storage fields | One strong primary vessel per captain, with photo and distinct feature list |
| Customers | User-owned customer list with display name, email, phone, notes | Ten customers per captain, reused in trips and reminders |
| Trips | User-owned trip records with one primary customer, vessel, date/time, location, trip type, species, notes, status fields | Three documented trips per captain, rich trip notes and status variety |
| Media assets | Trip-owned private storage records, hero/crew and best-catch flags, signed URL display | At least two images per trip, with crew and best catch flags |
| Generated content | Trip-owned drafts for social posts, recaps, follow-ups, status/copy/use tracking | Populate Facebook, Instagram, recap, and follow-up drafts for each trip |
| Tasks/reminders | User-owned tasks linked to trips/customers | Follow-up, post-trip, testimonial, and proof-reuse reminders |
| Catch entries | Structured catch rows with species, quantity, size, customer, gear/bait/method, privacy, verification, photo ids | Species totals, trophy records, and public profile differentiators |
| Captain logs | One text note record per trip, voice-note scaffold available | Realistic captain observations used by generated content |
| Trip conditions | NOAA-style fields plus captain observations and AI summary | Tide/weather/water/captain condition records for each trip |
| Prompt questions/responses | Prompt scaffold with text response support | Guided answers for selected trips |
| Photo metadata | Metadata records linked to media assets, private GPS by default | Timestamp/device/generalized region metadata where media exists |
| Regional insights | User-owned future insight records | Light demo records for Sailor Talk/future intelligence without claiming live analytics |
| Field Tested episodes | Future architecture table exists | Optional planned/demo records only; keep clearly non-MVP |
| Gear inventory | Future architecture table exists | Optional sponsored/review gear samples to make Tackle Box roadmap tangible |
| Giveaways | Future architecture table exists | Optional draft giveaway records with disclosure/legal fields |

### Current UI Surfaces To Populate

| Route | What demo data should exercise |
| --- | --- |
| `/dashboard` | Stats, open reminders at top, recent trips, recent ledger cards, public profile link |
| `/proof-library` | Trip list/ledger filters, hero images, generated-content counts, catch summaries |
| `/trips/new` | Keep real entry flow intact; not seed-specific |
| `/trips/[tripId]` | Trip details, media gallery, catch log summary, Captain's Log, conditions, generated drafts, reminders |
| `/trips/[tripId]/edit` | Existing data density and validation behavior |
| `/trips/[tripId]/catch` | Structured catch entry density, trophy/photo assumptions |
| `/customers` | Ten realistic customers per captain, contact variety, notes |
| `/customers/[customerId]` | Associated trips/media history and customer memory |
| `/content` | Generated drafts across trips and platforms |
| `/calendar` | Upcoming/booked trip records first, then planning placeholders |
| `/reminders` | Open, snoozed, and completed task variety |
| `/settings` | Profile fields, preferred tone/CTA, vessel photos/features, credentials |
| `/captains/[captainId]` | Public social-facing captain profile, vessel list, credentials, catch stats/trophies |
| `/captains/[captainId]/vessels/[vesselId]` | Public vessel detail with features and photo |
| `/tackle-box` and children | Future/planned pages with enough seeded architecture to make direction understandable |

## Demo Coverage Plan

The demo world should contain exactly:

- 5 fictional captains/auth users.
- 5 captain profiles with distinct business brands, tones, regions, credentials, and booking/website details.
- 5 primary vessels, one per captain, each with type, passenger count, draft inches, purpose, feature list, and image.
- 50 customers total, ten per captain.
- 15 trips total, three per captain.
- At least 30 trip media records, minimum two per trip.
- Generated content for each trip: Facebook post, Instagram caption, trip recap, and customer follow-up where supported.
- Structured catch entries for each trip, with selected photo ids linked for trophy display.
- Captain logs, trip conditions, prompt responses, tasks/reminders, and photo metadata for most or all trips.
- Optional future-facing records for regional insights, gear inventory, field test episodes, and giveaways where they help reveal Tackle Box direction without pretending those features are live.

## Demo Seed Architecture

Use a deterministic, centralized demo system instead of scattered inserts.

Recommended files:

- `demo/content/demo-world.ts`: canonical five-captain content manifest.
- `demo/content/types.ts`: manifest types that mirror current schema without coupling UI code to seed internals.
- `demo/assets/README.md`: asset rules and naming scheme.
- `demo/assets/captains/...`: captain portrait/identity assets.
- `demo/assets/vessels/...`: vessel images.
- `demo/assets/trips/...`: trip gallery images.
- `scripts/demo/seed.ts`: creates/upserts demo users and data.
- `scripts/demo/reset.ts`: removes demo users, app rows, and storage assets.
- `scripts/demo/reseed.ts`: reset then seed.

Recommended package scripts:

```json
{
  "demo:seed": "tsx scripts/demo/seed.ts",
  "demo:reset": "tsx scripts/demo/reset.ts",
  "demo:reseed": "tsx scripts/demo/reseed.ts"
}
```

The project does not currently include `tsx`, so CL-DEMO-03 should either add it as a dev dependency or implement seed scripts as plain Node ESM/TypeScript-safe JavaScript.

## Idempotency And Safety

The demo data should be identifiable and removable without touching real users.

Recommended strategy:

- Use a deterministic demo email domain such as `demo.catchledger.local`.
- Require an explicit environment flag such as `DEMO_SEED_ENABLED=true`.
- Use Supabase Admin/Auth APIs with a service-role key only in server-side seed scripts.
- Never expose service-role keys to Next.js client code.
- Reset by locating demo auth users by email domain, then deleting those auth users so cascade rules remove owned rows.
- Remove demo storage prefixes for each demo user from `trip-media` and `vessel-photos`.
- Keep seed content versioned in the repo, but keep real secrets in local/Vercel environment variables.

## Image And Media Plan

The app supports:

- Trip media through the private `trip-media` bucket.
- Vessel photos through the `vessel-photos` bucket.
- Trophy previews through `catch_entries.photo_ids` linking to trip media ids.

Current gaps:

- Profiles do not yet have a dedicated captain portrait/avatar field.
- Business logos/brand images are not represented.
- Trip media is associated with a trip, not individual customers.

CL-DEMO-05 should add the smallest support needed for captain profile imagery if public profile pages need visible captain identity. A likely low-risk addition is profile image storage fields on `profiles`, mirroring vessel photo fields.

Media consistency rules for the seed:

- Each captain gets one anchor portrait identity.
- Vessel imagery matches the captain's business and vessel record.
- Trip images are attached only to the trip they represent.
- Customers depicted in image prompts must exist in that captain's customer list.
- Exact fishing locations remain private by default; public copy uses generalized regions.

## Known Product Gaps Exposed By The Audit

1. Trips currently support a single `customer_id`, while the demo and real charter behavior often need multiple guests/customers per trip.
   - Short-term demo approach: assign one primary customer per trip and reference party members in notes.
   - Better future fix: add a `trip_customers` or `trip_guests` join table.

2. Captain public profiles do not have a direct captain portrait field.
   - Short-term demo approach: vessel and catch imagery can carry the page.
   - Better future fix: add profile photo fields and display them in the public header.

3. Catch entries can link `photo_ids`, but the current UI does not make that relationship easy to manage.
   - Seed scripts can populate the relationship directly.
   - Future UI should let captains attach existing trip media to catch rows.

4. There is no review/testimonial table yet.
   - Seed customer notes and generated follow-up/review-request tasks for now.
   - A future `testimonials` table may be useful once public captain pages mature.

5. Public posts/feed behavior is not fully modeled.
   - Generated content exists, but there is no explicit public/published feed model.
   - Use `status = used` for demo "published/share-ready" drafts only if the UI already treats it sensibly; otherwise document the need for a public content surface.

6. Demo seeding hosted Supabase requires a service-role key.
   - That key must remain local or Vercel/server-only.
   - CL-DEMO-03 must document exactly how reseeding is executed.

## Refined Tranche Plan

### Tranche CL-DEMO-01: Audit the App and Map the Demo Coverage Plan

Goal: Inspect the current schema, flows, and UI surfaces and define the demo coverage strategy.

Acceptance criteria:

- Current entity map exists.
- UI/demo target map exists.
- Gaps and seed architecture are documented.
- Next tranches have a concrete implementation direction.

Suggested commit message:

`docs: add CatchLedger demo seeding coverage plan`

### Tranche CL-DEMO-02: Create the Demo World Bible

Goal: Create the canonical content manifest for the five captains before touching the database.

Scope:

- Five captains with distinct identity, business, tone, region, credentials, and profile highlight.
- Ten customers per captain.
- Three trips per captain.
- Catch/story/condition/content/media requirements per trip.
- Asset prompt descriptions and filename targets.

Artifacts expected:

- `demo/content/types.ts`
- `demo/content/demo-world.ts`
- `demo/assets/README.md`

Suggested commit message:

`feat: add canonical demo content manifests for five captains`

### Tranche CL-DEMO-03: Seed Core Entities and Relationships

Goal: Implement idempotent core seed/reset/reseed scripts.

Scope:

- Demo auth users.
- Profiles.
- Vessels.
- Customers.
- Trips.
- Basic package scripts and seed documentation.

Acceptance criteria:

- Five demo accounts can be seeded from scratch.
- Each has one vessel, ten customers, and three trips.
- Reseeding is predictable and isolated to demo users.

Suggested commit message:

`feat: seed core demo captains vessels customers and trips`

### Tranche CL-DEMO-04: Populate Rich Feature Usage

Goal: Make the site feel actively used beyond bare records.

Scope:

- Captain logs.
- Trip conditions.
- Prompt responses.
- Catch entries.
- Generated content.
- Tasks/reminders.
- Photo metadata scaffolding.
- Optional regional/gear/giveaway future records if useful.

Acceptance criteria:

- Dashboard, ledger, trip detail, customers, content, reminders, and public profile pages all show believable data.
- Content references actual seeded trip/catch/customer facts.

Suggested commit message:

`feat: enrich CatchLedger demo dataset with realistic feature usage`

### Tranche CL-DEMO-05: Create the Image and Media Layer

Goal: Add consistent visual assets and attach them to the right records.

Scope:

- Captain identity images.
- Vessel images.
- Trip gallery images.
- Media upload/import script.
- Trophy catch photo links.
- Asset manifest.

Acceptance criteria:

- Each captain has a consistent visible identity.
- Each trip has at least two believable images.
- Vessel and trophy previews display through existing signed URL flows.

Suggested commit message:

`feat: add consistent demo media assets for captains and trips`

### Tranche CL-DEMO-06: UI Walkthrough, Gap Detection, and Polish Pass

Goal: Walk through the populated demo and fix/document what the full data reveals.

Scope:

- Browser walkthrough of core private and public flows.
- Low-risk UI fixes for data density, copy, empty states, navigation confusion, and mobile layout.
- Gap report.

Artifacts expected:

- `docs/demo-gap-report.md`
- Minor polish changes where clear.

Suggested commit message:

`chore: polish populated demo environment and document uncovered gaps`

## Notes And Assumptions

- The demo should target the hosted Supabase project only when a seed script is explicitly configured with safe demo environment variables.
- The demo captains should be fictional and internally consistent; no real captain identity should be implied.
- The seed scripts may need `SUPABASE_SERVICE_ROLE_KEY` locally, but the app must continue using only public anon keys client-side.
- The first working seed pass can use generated or imported local assets; production-grade brand visuals are not required yet.
- Future Tackle Box records should remain clearly planned/future and should not distract from trip-to-proof MVP workflows.
