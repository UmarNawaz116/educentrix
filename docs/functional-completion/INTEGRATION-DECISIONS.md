# Integration Decisions

## Confirmed

1. The frontend remains mock-first and must preserve an explicit demo/live split.
2. Backend authorization is authoritative. Frontend guards and hidden actions are navigation controls only.
3. Scheduler and risk values are opaque server outputs. The frontend will display provenance, freshness, scope, and unavailable states without calculating or fabricating results.
4. Section-scoped backend routes are the current source of truth where they conflict with the proposed generic paths.
5. The checked-in `BACKEND` tree is read-only reference material for this program.

## Open decisions

| ID | Decision | Owner | Why it blocks frontend completion |
| --- | --- | --- | --- |
| DEC-FC-01 | Canonical live OpenAPI/version and response envelope | Backend + frontend | Proposed contract and backend routes currently differ materially |
| DEC-FC-02 | Admin-created account invitation versus temporary-password flow | Backend/product | Determines form fields, success copy, and security states |
| DEC-FC-03 | Assessment publication endpoint and lifecycle | Backend/product | Current frontend demo has publication; observed backend router does not |
| DEC-FC-04 | Quiz engine scope: records only versus timed questions/attempts | Product/backend | Required to distinguish a real workflow from a visual-only authoring page |
| DEC-FC-05 | File storage/download authorization and upload idempotency | Backend/security | Required for real selection, persistence, retrieval, retry, and privacy |
| DEC-FC-06 | Published grades endpoint and grade publication semantics | Backend | `/me/grades` conflicts with observed `/student/progress` |
| DEC-FC-07 | Calendar, habits, and notifications route ownership | Backend | No corresponding routers are registered in the inspected app |
| DEC-FC-08 | Identifier and role vocabulary (`faculty` versus backend `teacher`) | Backend/product | Affects typed schemas, routing, permission copy, and fixtures |
