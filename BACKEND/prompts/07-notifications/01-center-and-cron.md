# Prompt: Notification center + cron

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Implement Smart Notification Center (non-AI):
- Notification model (userId, type, title, body, readAt, metadata)
- List + mark-read APIs for current user
- Emit campus notification to relevant users when an event is published
- node-cron job that can create 5-day and 2-day deadline reminders for unsubmitted assignments using fixtures/seed data
- Shared schemas
- Swagger + smoke

## Suggested routes
- `GET /api/notifications`
- `POST /api/notifications/:id/read`
- `POST /api/notifications/read-all`

## Constraints
- Install `node-cron` via workspace CLI.
- Cron should be disableable in test/smoke via env (`CRON_ENABLED=false`) with a manual "run reminders once" admin/dev endpoint or scripted function for deterministic smoke.
- No AI ranking/personalization beyond role/audience basics.

## Acceptance checks
1. Publishing an event creates campus notifications (or seeded equivalent).
2. Deadline reminder runner creates expected fixture notifications.
3. List/mark-read works.
4. Smoke passes with cron disabled and explicit reminder run.
5. Intern-context documents cron env flags.

## Deliverable format
Commands, env flags, routes, how to trigger reminders in smoke, smoke updates.
