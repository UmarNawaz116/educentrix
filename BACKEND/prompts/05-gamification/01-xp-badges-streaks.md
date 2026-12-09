# Prompt: XP, badges, streaks

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Implement Gamification engine backend:
- Gamification profile per user (xp, level, streakCount, badges[])
- Award service called from at least one real action (habit check-in and/or assignment submit stub)
- `GET /api/gamification/me`
- Shared schemas for profile response
- Swagger + smoke proving XP increments after rewarded action

## Constraints
- Rewards must map to meaningful academic/productivity actions.
- Do not award XP for bare login unless Abdullah approves.
- No AI involvement.
- Keep badge rules simple and documented in code comments + intern-context.

## Acceptance checks
1. Profile endpoint works for authenticated user.
2. Performing rewarded action increases XP (and updates streak if applicable).
3. Smoke covers before/after XP.
4. Intern-context notes badge/XP rules briefly.

## Deliverable format
Commands, award rules summary, routes, smoke updates.
