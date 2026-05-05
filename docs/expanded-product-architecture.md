# CatchLedger Expanded Product Architecture

CatchLedger remains a trip-to-proof workflow product first:

Trip happens -> captain records proof -> CatchLedger generates content, follow-up, ledger value, and future booking leverage.

The expanded architecture adds rails for Captain's Log, conditions, metadata, Tackle Box, Field Tested, Sailor Talk, Tide Watcher Calendar, gear, and giveaways without letting those future features block the MVP.

## Navigation

Main app navigation now includes:

- Dashboard
- Trips
- Content
- Ledger
- Customers
- Calendar
- Tackle Box
- Reminders
- Settings

`Ledger` remains the softer product name for the original proof library. `Reminders` stays visible because it is part of the current MVP workflow.

## MVP Boundary

Live or near-MVP:

- Captain account and business profile
- Vessel profile
- Trip creation/detail/edit/list
- Photo upload and private signed media display
- Structured catch logging
- Captain's Log text notes
- Manual trip condition capture
- Basic prompt-answer scaffolding
- AI/mock content generation from trip facts
- Customer history and follow-up reminders
- Ledger retrieval and reuse

Planned/future only:

- Full Tackle Box media system
- Field Tested episode workflows
- Gear inventory operations
- Sponsored giveaways
- Advanced Sailor Talk intelligence
- Tide Watcher Calendar planning engine
- Automatic voice transcription
- Auto-posting to social networks

## Privacy Principle

Exact fishing locations must stay private by default.

Database architecture uses `location_privacy_mode` for photo metadata and catch observations. Public content and future insight reports should use generalized regions unless a captain explicitly chooses otherwise.

## Compliance Principle

Gear reviews, sponsor campaigns, affiliate links, and giveaways must support disclosure text. Giveaways must eventually support eligibility rules, audience, prize value, winner selection method, date windows, and legal text.

## Implemented Scaffolds

The database now includes:

- `captain_logs`
- `voice_notes`
- `trip_conditions`
- `prompt_questions`
- `prompt_responses`
- `photo_metadata`
- extended `catch_entries`
- `regional_insights`
- `field_test_episodes`
- `gear_inventory_items`
- `giveaways`

All user-owned tables have RLS enabled with own-row policies. Prompt questions support global questions plus future user-owned questions.
