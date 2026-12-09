# Graphify setup (supervisor + intern)

This repository keeps two Graphify contexts so supervisor and intern agents can transfer context between systems.

## Layout
- Intern corpus (shared in git): `intern-context/`
- Intern graph output: `graphify-out/intern/` (symlink to `intern-context/graphify-out`)
- Supervisor corpus (local only, not pushed): `supervisor-context/`
- Supervisor graph output (local only): `graphify-out/supervisor/`

## Docs Husnain must follow
- `Docs/GRAPHIFY_INTERN_UPDATES.md` (mandatory update workflow)
- `Docs/ONBOARDING.md`
- `Docs/IMPLEMENTATION_PLAN.md`
- `COPILOT_INSTRUCTIONS.md`
- `prompts/`

## Rebuild after doc edits
```bash
graphify update supervisor-context
graphify update intern-context
```

## Query examples
```bash
graphify query "What modules are in scope for Husnain?" --graph graphify-out/intern/graph.json
graphify query "What is the implementation phase order?" --graph graphify-out/supervisor/graph.json
```

## Transfer between machines
Commit `intern-context/`, `Docs/`, `prompts/`, and intern graph outputs. Keep `supervisor-context/` local. On the other machine: `git pull`, then query. Rebuild only if docs changed.
