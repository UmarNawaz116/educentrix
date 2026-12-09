# Keep intern-context Graphify updated

Husnain owns `intern-context/`. After meaningful work, update it the same day.

## What belongs in intern-context
- Decisions (stack choices, schema choices, API shapes)
- Module status (done / in progress / blocked)
- Smoke commands and last result
- Pitfalls and fixes
- Links to shared schemas added in `packages/shared`

Do not dump huge code. Dump durable knowledge.

## Suggested files
```text
intern-context/
  INTERN.md
  FYP_INTERNSHIP_GUIDANCE.md
  JOURNAL.md                 # dated short entries
  modules/
    auth.md
    academic-hub.md
    uploads.md
    productivity.md
    gamification.md
    notice-board.md
    notifications.md
    preferences.md
  graphify-out/              # generated
```

Create module files as you enter each phase.

## Entry template (copy into JOURNAL.md)
```markdown
## YYYY-MM-DD - <module>
- Done:
- Shared contracts touched:
- Smoke: `./scripts/smoke.sh` -> PASS/FAIL
- Blockers:
- Theory note (1 to 3 sentences):
```

## Update workflow (mandatory)
```bash
# 1) edit markdown under intern-context/
# 2) rebuild graph
graphify update intern-context

# 3) quick sanity query
graphify query "What is the status of auth?" --graph graphify-out/intern/graph.json
```

If docs/papers changed heavily and `graphify update` is not enough for semantic refresh, ask Abdullah / agent to run a fuller Graphify rebuild.

## When to update
Update after any of these:
- finishing a phase in `IMPLEMENTATION_PLAN.md`
- changing a shared Zod schema
- adding a smoke case
- changing env/tooling requirements
- resolving a blocker worth remembering

## Supervisor sync
Abdullah reads `supervisor-context` for oversight. Husnain should not need to edit supervisor context daily. If a decision needs supervisor memory (scope change, stack change), tell Abdullah so it can be mirrored.

## Do not
- Commit secrets into intern-context
- Leave graph stale for multiple days of active coding
- Store one-off chat logs; store distilled decisions instead
