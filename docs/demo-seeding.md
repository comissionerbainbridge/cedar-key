# CatchLedger Demo Seeding

The demo seed system creates five fictional captains with complete records:

- profile
- vessel
- ten customers
- three trips
- captain logs
- trip conditions
- catch entries
- prompt responses
- generated content drafts
- tasks/reminders

Media files are added in a later CL-DEMO tranche.

## Safety

The scripts refuse to run unless this environment variable is set:

```bash
DEMO_SEED_ENABLED=true
```

Demo users are identified by the email domain:

```text
demo.catchledger.local
```

Resetting deletes only Supabase Auth users with that demo email domain. App rows cascade from those auth users. Storage cleanup also removes objects under each demo user's prefix in the `trip-media` and `vessel-photos` buckets.

## Required Environment

Add these values locally. The service-role key must stay server-side/local only.

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DEMO_SEED_ENABLED=true
```

## Commands

```bash
npm run demo:assets
npm run demo:seed
npm run demo:media
npm run demo:reset
npm run demo:reseed
```

`demo:assets` generates local PNG demo images from the canonical manifest.

`demo:seed` is idempotent for the current manifest: it recreates app rows for each demo captain before inserting the current data.

`demo:media` uploads generated local assets to Supabase Storage, updates vessel photo fields, creates trip `media_assets`, creates `photo_metadata`, and links best-catch media ids to catch rows.

`demo:reset` deletes all demo auth users and their app/storage data.

`demo:reseed` runs reset, then seed.

## Demo Login Accounts

Each captain uses the same demo password:

```text
CatchLedgerDemo!2026
```

Emails:

```text
eli.mercer@demo.catchledger.local
marisol.vega@demo.catchledger.local
hank.rawlings@demo.catchledger.local
tasha.nguyen@demo.catchledger.local
caleb.brooks@demo.catchledger.local
```

## Current CL-DEMO-04 Scope

The current seed creates:

- Supabase Auth users
- `profiles`
- `vessels`
- `customers`
- `trips`
- `captain_logs`
- `trip_conditions`
- `catch_entries`
- `prompt_questions`
- `prompt_responses`
- `generated_content`
- `tasks`
- generated PNG image assets through `demo:assets`
- storage-backed captain portrait, vessel, and trip media through `demo:media`

The following are intentionally deferred to later tranches:

- photoreal image replacement
- regional insight and Tackle Box future records
