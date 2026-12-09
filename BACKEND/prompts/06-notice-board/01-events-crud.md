# Prompt: Campus notice board events

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Implement Campus Notice Board APIs:
- Event model: title, category, description, startAt, endAt?, location?, posterUrl?
- Admin create/update/delete
- Student/Teacher list + detail + category filter
- Shared Zod schemas
- Swagger + smoke

## Suggested routes
- `POST /api/events` (Admin)
- `GET /api/events?category=`
- `GET /api/events/:id`
- `PATCH /api/events/:id` (Admin)
- `DELETE /api/events/:id` (Admin)

## Constraints
- Keep create payload simple enough for a fast admin publish flow.
- Optional poster can reuse uploads module.
- No AI categorization.

## Acceptance checks
1. Admin can create event.
2. Student can list and filter by category.
3. Non-admin cannot create.
4. Smoke passes.
5. Intern-context note prepared.

## Deliverable format
Commands, schemas, routes, curl examples, smoke updates.
