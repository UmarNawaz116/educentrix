# Prompt: Full-path integration smoke

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Wire and verify one demoable non-AI path end to end:
login -> create/list course+assignment -> upload -> habit check-in -> XP increase -> create event -> notifications appear -> preferences round-trip.

Also:
- Expand `scripts/smoke.sh` to cover the full path
- Ensure `scripts/smoke-clear.sh` yields deterministic seeds
- Fix shared contract mismatches between api and web
- Refresh Swagger
- Write a complete intern-context summary for the path

## Constraints
- No AI modules.
- Prefer fixing contracts in `packages/shared` over local hacks.
- Do not delete failing assertions.

## Acceptance checks
1. `./scripts/smoke-clear.sh && ./scripts/smoke.sh` exits 0.
2. Full path documented with curl or scripted steps.
3. Intern-context JOURNAL + module files updated.
4. `graphify update intern-context` command included in the wrap-up.

## Deliverable format
Exact commands, failures found/fixed, final smoke output expectations, intern-context markdown to paste.
