# EduCentrix Frontend Planning Package

This directory is the planning authority for the EduCentrix frontend before application implementation begins. Every artifact is marked as proposed until the product, backend, and AI owners approve the open decisions and the shared OpenAPI contract.

## Deliverables

| Artifact                                                                 | Purpose                                                                                      |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| [requirements-traceability.md](requirements-traceability.md)             | Requirements, source evidence, success criteria, backlog tasks, and acceptance-test coverage |
| [role-permission-matrix.md](role-permission-matrix.md)                   | Least-privilege role and resource permissions                                                |
| [route-inventory.md](route-inventory.md)                                 | Public, shared, student, faculty, and administrator routes with guards and dependencies      |
| [frontend-architecture.md](frontend-architecture.md)                     | Runtime, folder, state, API, error, security, testing, and deployment architecture           |
| [feature-dependency-map.md](feature-dependency-map.md)                   | Delivery dependencies and sequencing constraints                                             |
| [openapi-proposal.md](openapi-proposal.md)                               | Contract conventions and unresolved API behavior                                             |
| [implementation-backlog.md](implementation-backlog.md)                   | Ordered frontend epics and tasks separated by compulsory, production, and optional scope     |
| [acceptance-test-catalog.md](acceptance-test-catalog.md)                 | Acceptance tests referenced by the traceability matrix and backlog                           |
| [decisions-and-gaps.md](decisions-and-gaps.md)                           | Contradictions, assumptions, and decisions requiring owner approval                          |
| [source-review-manifest.md](source-review-manifest.md)                   | Reviewed source inventory, precedence, exclusions, and privacy handling                      |
| [../DESIGN.md](../DESIGN.md)                                             | Academic Modernism design-system specification                                               |
| [../contracts/openapi.proposed.yaml](../contracts/openapi.proposed.yaml) | Draft OpenAPI 3.1 contract; not approved for backend implementation                          |

## Scope labels

- **FYP**: compulsory proposal feature or stated success criterion.
- **PROD**: production essential needed for safe, accessible, testable operation even when not named explicitly in the proposal.
- **OPT**: optional innovation that starts only after FYP and production gates pass.

## Source precedence

When sources disagree, use this order until the owners approve a replacement:

1. The current user instructions and frontend constraints.
2. The downloaded frontend planning kit, including its `AGENTS.md` and four specifications.
3. The final FYP proposal for compulsory scope and measurable success criteria.
4. Earlier proposal revisions for context only; conflicting details are unresolved, not silently adopted.
5. The legacy non-AI internship repository for historical architecture and endpoint ideas only.

No root `AGENTS.md`, application source, package manifest, or approved OpenAPI contract existed in the current workspace at the start of this planning task. The `AGENTS.md` read for this package came from the supplied planning kit.

## Approval gate

Do not scaffold application code until `DEC-001` through `DEC-020` in [decisions-and-gaps.md](decisions-and-gaps.md) are triaged, the authentication and authorization contract is approved, and the backend and AI owners accept the endpoint shapes they own.
