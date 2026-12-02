# Source Review Manifest

## Review boundary

The current workspace contained no root `AGENTS.md`, application source, package manifest, or approved API contract. The closest project-owned instruction set was the downloaded planning kit. Sources below were read before this package was finalized. Personal contact details present in proposal and intern files were intentionally excluded from all deliverables.

## Controlling frontend sources

| Source                                                                        | Use in this package                                                                                     | Precedence |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------- |
| Current user instructions in this task                                        | Product mission, stack, architecture, accessibility, testing, workflow, and non-implementation boundary | 1          |
| `C:\Users\pc\Downloads\educentrix-planning-kit\educentrix-planning\AGENTS.md` | Working rules, scope, ownership boundaries, and quality gates                                           | 2          |
| Planning kit `README.md` and `docs/01-product-and-routes.md`                  | Personas, product scope, routes, feature priority, and workflows                                        | 2          |
| Planning kit `docs/02-design-system.md`                                       | Academic Modernism direction, tokens, responsiveness, and component behavior                            | 2          |
| Planning kit `docs/03-integration-contract.md`                                | Proposed API, auth, errors, time, uploads, MSW, and service boundaries                                  | 2          |
| Planning kit `docs/04-quality-and-delivery.md`                                | Testing, security, performance, release, and evidence expectations                                      | 2          |
| Planning kit `prompts/BUILD-PROMPTS.md`                                       | Feature sequencing and completion expectations; treated as planning context, not authority to build     | 2          |

## Proposal sources

| Source                                                                               | Use in this package                                                                                                | Precedence |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ---------- |
| `C:\Users\pc\Downloads\_.Educentrix - final (3)....docx`                             | Final compulsory FYP objectives, module descriptions, success criteria, architecture image, and project exclusions | 3          |
| `C:\Users\pc\Documents\EduCentrix_Proposal_Updated (2) self.docx`                    | Earlier expanded scheduler, risk, reminders, and reward context; conflicting values remain open decisions          | 4          |
| `C:\Users\pc\Documents\EduCentrix_Proposal_Updated (2).docx`                         | Earlier proposal context and comparison                                                                            | 4          |
| `C:\Users\pc\Documents\GitHub\educentrix\Docs\EduCentrix.online fyp proposal ,.docx` | Historical proposal context only                                                                                   | 5          |

The final proposal was structurally extracted, including tables and embedded architecture/Gantt images. Full page rendering was unavailable because the managed document runtime did not include LibreOffice; see [decisions-and-gaps.md](decisions-and-gaps.md#document-review-limitation).

## Legacy repository sources

These files describe an earlier non-AI backend/shared-contract internship plan. They were used only to discover historical assumptions and contradictions, never to override the current frontend instructions.

- `COPILOT_INSTRUCTIONS.md`
- `Docs/ARCHITECTURE.md`
- `Docs/IMPLEMENTATION_PLAN.md`
- `Docs/ONBOARDING.md`
- `Docs/README.md`
- `Docs/SETUP.md`
- `Docs/SMOKE_TESTS.md`
- `Docs/TOOLING.md`
- `Docs/GRAPHIFY.md` and `Docs/GRAPHIFY_INTERN_UPDATES.md`
- `prompts/README.md` and all phase prompts under `prompts/00-foundation` through `prompts/09-integration`
- `intern-context/FYP_INTERNSHIP_GUIDANCE.md`, `intern-context/INTERN.md`, and `intern-context/JOURNAL.md`
- Both generated `intern-context/graphify-out/**/GRAPH_REPORT.md` summaries

Generated graph JSON/HTML, signatures, and manifests were inventoried but not treated as requirements sources because their originating Markdown was read directly. No backend or AI implementation was inspected or modified because none exists in the current workspace and the task forbids implementing those layers.

## Reconciliation rules applied

1. Higher-precedence sources win only when the intent is explicit and within frontend scope.
2. Lower-precedence specifics that materially change behavior are recorded as decisions, not silently merged.
3. Backend/AI-owned formulas, classifications, grants, reminders, and aggregates remain opaque service outputs.
4. Historical JWT, Cloudinary, cron, and monorepo choices are proposals until current owners approve them.
5. Personally identifying proposal/intern data is not reproduced in routes, fixtures, examples, or planning artifacts.
