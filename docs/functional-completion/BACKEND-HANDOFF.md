# Phase 00 Backend Handoff

These are contract requests from the frontend team. No backend code was changed. Items are separated from verified source findings: a route existing in the checked-in reference is not the same as a live deployed route or an approved product contract.

## Verified source findings

- Admin user creation supports `student`, `teacher`, and `admin`; student creation requires `regNo`.
- Admin sections carry `teacherId`, so faculty allocation is represented during section create/update.
- Admin enrollment routes support one/many student IDs and CSV import with dry-run.
- Assignment/lab submission accepts multipart `file`; materials accept multipart `title` plus `file`.
- Quiz records support teacher/admin bulk upsert and role-scoped reads.
- Grading supports teacher/admin `PUT /submissions/:id/grade` with `{marks,feedback?}`.
- Scheduler and risk route families are section-scoped in the backend source.
- Planner and gamification routes are registered. Habits service code exists, but no habit router is registered in `app.ts`.
- Calendar, campus-event, and notification routers are not registered in the inspected backend app.

## Required backend confirmation

Phase 02 frontend implementation now uses the verified admin user operations. The backend must still confirm whether omitted department/program/employment metadata belongs in a future profile/academic contract, and whether admin-to-admin creation is policy-approved for every admin or requires an additional capability.

1. Publish the canonical versioned OpenAPI contract, including every method, role/ownership rule, UUID identifier, pagination envelope, success envelope, error envelope, request ID, and session-expiry behavior.
2. Confirm admin account creation policy: supplied temporary password versus invitation/reset flow, first-login behavior, and whether an admin may create another admin.
3. Publish the assessment publication endpoint and lifecycle, or explicitly remove publication from the compulsory live workflow.
4. Confirm whether online quiz questions, attempts, answer persistence, timing, submission, and result release are in scope. The inspected backend currently exposes quiz records only.
5. Document file retrieval/download authorization, signed URL lifetime, accepted MIME types, 10 MB limit, antivirus/storage result, retry/idempotency behavior, and deletion semantics.
6. Provide the published-grade read and publication contract. The frontend currently expects `/me/grades` and publish-grade, while the backend registers only grade write and `/student/progress`.
7. Register/document canonical calendar routes with range, timezone, timetable, assessment, and campus-event semantics.
8. Register/document habits, goals, and notifications routes, including request schemas and privacy/role scope.
9. Register/document campus-event CRUD, audience, publish/cancel/archive lifecycle, and notification fan-out.
10. Confirm scheduler choose/override linkage to assessment creation and risk visibility for student self-view versus faculty/admin section access.
11. Confirm whether `teacher` remains the wire role while the frontend presents `faculty`.

## Evidence required for closure

For each handoff item, provide the approved route/controller/DTO/OpenAPI reference plus authenticated success, validation failure, forbidden, not-found, and conflict/session-expiry examples where applicable. The frontend will then implement typed adapters, runtime validation, and matching MSW handlers without silent mock fallback.
