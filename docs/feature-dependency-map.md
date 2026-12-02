# Feature Dependency Map

## Delivery graph

```mermaid
flowchart TD
    D0["Approve contracts and decisions FE-001"] --> D1["Scaffold and quality foundation FE-002"]
    D1 --> D2["Design tokens and component foundations FE-003"]
    D1 --> D3["Typed API MSW auth FE-005"]
    D2 --> D4["Responsive shell and routing FE-004"]
    D3 --> D4
    D3 --> P0["Shared state and resiliency PE-007"]

    D4 --> S1["Student academic core FE-100"]
    D4 --> F1["Faculty academic core FE-110"]
    D4 --> A1["Admin academic core FE-120"]
    S1 --> SUB["Files and submissions FE-130"]
    F1 --> GR["Grades and quiz records FE-140"]
    S1 --> CAL["Calendar and timetable FE-150"]
    F1 --> CAL
    A1 --> CAL

    F1 --> SCH["Scheduler integration FE-200"]
    CAL --> SCH
    GR --> RISK["Risk insight integration FE-210"]
    S1 --> RISK

    S1 --> STUDIO["Personal Studio FE-300"]
    CAL --> STUDIO
    STUDIO --> REWARD["Gamification UI FE-310"]
    SUB --> REWARD

    A1 --> CAMPUS["Campus publishing FE-320"]
    CAMPUS --> NOTIFY["Notification center FE-330"]
    SUB --> NOTIFY

    D2 --> PREF["Preferences FE-340"]
    D3 --> PREF
    S1 --> DASH["Role dashboards and charts FE-350"]
    F1 --> DASH
    A1 --> DASH
    RISK --> DASH
    PREF --> DASH

    D2 --> AX["Accessibility PE-001"]
    D3 --> SEC["Security and privacy PE-002"]
    D1 --> TEST["Testing and CI PE-003"]
    D4 --> PERF["Performance PE-004"]
    CAL --> TIME["Locale and timezone PE-005"]
    D3 --> DEMO["Demo production separation PE-006"]

    DASH --> SEARCH["Search OI-001"]
    D4 --> ONBOARD["Onboarding OI-002"]
    AX --> PWA["PWA OI-003"]
    SEC --> PWA
    PERF --> ART["Selective 3D OI-004"]
    STUDIO --> FOCUS["Focus timer OI-005"]
    CAL --> EXPORT["Calendar export OI-006"]
    A1 --> AUDIT["Roles and audit OI-007"]
    RISK --> ADV["Advanced insights OI-008"]
```

## Critical path

1. Approve the authentication, role, error, pagination, date/time, upload, scheduler, risk, and preference decisions.
2. Validate and approve the OpenAPI contract.
3. Scaffold quality tooling, design tokens, typed API adapter, MSW, auth, and the responsive shell.
4. Complete student academic core, faculty academic core, and administrator structure management.
5. Add submissions/grades/calendar so scheduler, risk, dashboards, reminders, and gamification have real domain context.
6. Complete campus and notifications, then Personal Studio and rewards.
7. Run full accessibility, security, performance, integration, and usability evidence gates.
8. Consider optional features only after compulsory and production rows are green.

## Dependency rules

- Scheduler UI cannot be accepted before assessment drafts, section selection, institution timezone, and service error shapes exist.
- Risk UI cannot be accepted before role scope, evidence fields, unknown/stale semantics, and student visibility are approved.
- Rewards cannot be accepted before backend-owned reward-event semantics exist; the UI does not infer awards from local actions.
- Dashboard widgets cannot be finalized before each contributing feature exposes stable summary fields.
- Notifications depend on stable deep-link targets and deleted-target fallback behavior.
- PWA work starts last because its service worker can conflict with MSW and mishandle private data.

## Parallel work that is safe

- Design tokens/component showcase can proceed alongside draft contract review.
- Student, faculty, and administrator route skeleton tests can proceed after shell/auth metadata is stable, but feature pages wait for approved DTOs.
- Campus publishing and Personal Studio can proceed in parallel after API/MSW foundations because they have limited shared domain state.
- Accessibility test utilities, fictional data factories, and contract validation can be built continuously from the foundation milestone.
