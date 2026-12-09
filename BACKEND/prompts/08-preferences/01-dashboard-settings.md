# Prompt: Dashboard preferences

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Implement personalized dashboard preferences API:
- Persist theme (one of four), darkMode, highContrast, fontSize, widgets visibility JSON
- `GET /api/preferences` and `PUT /api/preferences` for current user
- Shared Zod schema with defaults
- Swagger + smoke round-trip
- Minimal web settings wiring optional but preferred if time allows

## Constraints
- Preferences are per-user.
- Validate with shared schema; reject unknown themes.
- No AI.

## Acceptance checks
1. PUT then GET returns saved preferences.
2. Defaults returned for new users.
3. Smoke round-trip passes.
4. Intern-context note lists preference fields.

## Deliverable format
Commands, schema, routes, curl examples, smoke updates.
