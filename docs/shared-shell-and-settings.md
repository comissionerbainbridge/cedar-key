# Shared App Shell and Settings

## What was completed

- Extracted the repeated protected app layout into `src/components/app-shell.tsx`.
- Dashboard, trips, ledger, customers, reminders, and settings now use the same shell.
- Added `/settings` as a protected route.
- Added business profile settings.
- Added tone and call-to-action settings.
- Added vessel edit/add forms.
- Added a read-only account panel.
- Added a read-only AI mode panel.

## Files changed

- `middleware.ts`
- `src/components/app-shell.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/trips/layout.tsx`
- `src/app/proof-library/layout.tsx`
- `src/app/customers/layout.tsx`
- `src/app/reminders/layout.tsx`
- `src/app/settings/layout.tsx`
- `src/app/settings/page.tsx`
- `src/components/settings/business-settings-form.tsx`
- `src/components/settings/vessel-settings-form.tsx`
- `src/lib/settings/actions.ts`

## Key implementation notes

- The shell owns auth checks, onboarding redirect, navigation, and sign-out.
- Settings writes remain user-scoped through existing profile and vessel services.
- Vessels can be added or updated from settings. Deactivation/deletion is intentionally not included yet.
- No billing, public profile, or account deletion features were added.

## Verification

- `npm run lint` passed.
- `npm run build` passed.
- `tsc --noEmit` passed after the build refreshed Next route types.

## Remaining rough edges

- Navigation is shared now, but it is still a simple wrapping nav. A bottom mobile nav may become worthwhile after phone testing.
- Vessel deletion/deactivation is not exposed yet.
- Settings does not include password/email management; Supabase Auth owns that flow for now.
