# Tranche 8.6 - Customer Memory

## What was completed

- Added `/customers`.
- Added `/customers/[customerId]`.
- Added direct customer creation from `/customers`.
- Added customer summary cards with contact info, trip count, and last trip.
- Added editable customer contact details and notes.
- Added linked trip history on customer detail.
- Added structured catch history from linked trips.
- Added associated media history from linked trips using signed URLs.
- Added linked reminders/tasks on customer detail.
- Added Customers to protected navigation.
- Linked customer name from trip detail to the customer record.

## Files changed

- `middleware.ts`
- `src/app/customers/layout.tsx`
- `src/app/customers/page.tsx`
- `src/app/customers/[customerId]/page.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/trips/layout.tsx`
- `src/app/reminders/layout.tsx`
- `src/app/proof-library/layout.tsx`
- `src/app/trips/[tripId]/page.tsx`
- `src/components/customers/customer-edit-form.tsx`
- `src/lib/customers/actions.ts`
- `src/lib/services/customer-service.ts`

## Key implementation notes

- This is intentionally customer memory, not full CRM software.
- Customers remain user-scoped through existing RLS policies.
- Customer records are created through trip entry for now.
- Customer detail pulls trip history, structured catch rows, and reminders from existing tables.

## Acceptance check

- User can browse customers: implemented.
- User can add a customer directly: implemented.
- User can open a customer detail page: implemented.
- User can update contact info and notes: implemented.
- Linked trips are visible: implemented.
- Linked structured catch history is visible: implemented.
- Linked media history is visible: implemented.
- Linked reminders are visible: implemented.
- Trip detail links to the customer record: implemented.

## Caveats

- There is no separate “new customer” page yet. Customers can be created directly on `/customers` or during trip entry.
- Reminder creation can link trips, but the current manual reminder form does not directly choose a customer without a trip.
- No CRM pipeline, bulk messaging, email sending, tags, or segmentation were added.
- Customer media currently shows the latest 9 files and links back to the trip galleries for full context.
