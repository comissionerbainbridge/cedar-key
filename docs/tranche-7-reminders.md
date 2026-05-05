# CatchLedger Tranche 7 Reminders Notes

Implemented:

- `/reminders`
- `taskService`
- Manual task creation
- Complete task action
- Snooze task action
- Linked trip context on reminders
- Dashboard open-task preview
- Auto-create `post_trip` reminder after content generation/regeneration

Task behavior:

- Open reminders include `open` and `snoozed` tasks.
- Completing a task sets `status = completed` and `completed_at`.
- Snoozing sets `status = snoozed` and `snoozed_until`.
- Auto post-trip reminders are idempotent for each trip while an open/snoozed `post_trip` task already exists.

Scope intentionally deferred:

- No email/SMS sending.
- No recurring automation rules.
- No notification delivery.
