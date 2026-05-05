# CatchLedger Tranche 4 Trip CRUD Notes

Implemented:

- `/trips`
- `/trips/new`
- `/trips/[tripId]`
- `/trips/[tripId]/edit`
- `tripService`
- `customerService`
- Create and update server actions.
- Basic list filters for search, vessel, and posting status.
- Optional existing customer assignment or quick new-customer creation.
- Dashboard links and recent trips preview.

Validation choices:

- Required: `trip_date`, `vessel_id`, `launch_location`, `trip_type`.
- `party_size` must be a positive whole number when provided.
- New customer creation requires a name.
- A form cannot select an existing customer and create a new one at the same time.

Ownership posture:

- All reads and writes use the authenticated user id.
- Trip update filters by both `id` and `user_id`.
- RLS and composite foreign keys from Tranche 2 remain the database-level enforcement layer.

Scope intentionally deferred:

- No media upload in this tranche.
- No AI generation in this tranche.
- No delete flow yet; editing preserves the pilot workflow without adding destructive behavior.
