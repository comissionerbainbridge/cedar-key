# CatchLedger Tranche 3 Onboarding Notes

Implemented:

- `/onboarding` protected page.
- Business/profile upsert.
- Tone and CTA preferences.
- First active vessel create/update.
- Dashboard gate for incomplete users.
- Completed onboarding users are redirected away from onboarding to `/dashboard`.

Completeness rule:

- `profiles.onboarding_completed_at` must be set.
- User must have at least one active vessel.

Validation choices:

- Either captain name or business name is required.
- First vessel name is required.
- `max_passengers` must be a positive whole number when provided.
- Website and booking links are optional; if a URL has no protocol, `https://` is added before saving.

Route behavior:

- Unauthenticated `/onboarding` and `/dashboard` requests redirect to `/sign-in`.
- Authenticated but incomplete `/dashboard` requests redirect to `/onboarding`.
- Authenticated and complete `/onboarding` requests redirect to `/dashboard`.
