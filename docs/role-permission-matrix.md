# Role and Permission Matrix

## Permission model

This matrix is a frontend visibility and workflow specification, not an authorization implementation. The Express API must independently enforce institution, role, course, section, enrollment, ownership, status, and field-level rules for every request.

Legend:

- **Own**: only the authenticated user's record.
- **Assigned**: only courses, sections, or students explicitly assigned to the faculty member.
- **Institution**: records in the active institution/tenant.
- **Aggregate**: de-identified or policy-approved reporting; not arbitrary individual access.
- **No**: destination and action are hidden or disabled, and the API must return 403 if called directly.
- **Conditional**: requires an unresolved policy or optional contract.

## Resource permissions

| Resource or action                                       | Student                  | Faculty              | Administrator              | Notes and server checks                                                         |
| -------------------------------------------------------- | ------------------------ | -------------------- | -------------------------- | ------------------------------------------------------------------------------- |
| Authenticate and end own session                         | Own                      | Own                  | Own                        | Session endpoint returns server-authoritative role and scopes.                  |
| View/edit own profile                                    | Own                      | Own                  | Own                        | Sensitive identity fields may be read-only or administrator-managed.            |
| View/edit appearance and notification preferences        | Own                      | Own                  | Own                        | Theme settings are per user; institution defaults are separate.                 |
| View own notifications; mark read                        | Own                      | Own                  | Own                        | Notification target and deep-link authorization are checked separately.         |
| Browse campus feed and event details                     | Institution audience     | Institution audience | Institution audience       | Audience may further restrict by role, department, program, or section.         |
| Create/edit/preview/publish/cancel/archive campus events | No                       | No                   | Institution                | Publication may require a separate permission from general admin.               |
| View enrolled or assigned courses                        | Enrolled                 | Assigned             | Institution                | API scopes fields and related sections.                                         |
| Create or retire courses                                 | No                       | No                   | Institution                | Prefer archive over destructive delete once referenced.                         |
| View sections                                            | Enrolled                 | Assigned             | Institution                | Section membership is checked by API.                                           |
| Manage section enrollments and faculty assignment        | No                       | No                   | Institution                | Bulk import is unresolved.                                                      |
| View course roster                                       | No                       | Assigned             | Institution                | Student privacy rules limit exported fields.                                    |
| Create/edit/archive course resources                     | No                       | Assigned             | Institution                | Faculty must be assigned to the course/section.                                 |
| Read/download course resources                           | Enrolled                 | Assigned             | Institution                | File URLs are short-lived and authorized.                                       |
| Create/edit assessment drafts                            | No                       | Assigned             | Institution override only  | Institution override requires audit reason if enabled.                          |
| Request scheduler recommendations                        | No                       | Assigned             | Conditional                | Only for a permitted draft assessment and target sections.                      |
| Confirm scheduler date or override recommendation        | No                       | Assigned             | Conditional                | Backend revalidates conflicts at publish time and records override reason.      |
| Publish/close/reopen assessment                          | No                       | Assigned             | Conditional                | Reopen/close policy is unresolved; server checks assessment state.              |
| View assessment details                                  | Enrolled published       | Assigned             | Institution                | Draft fields are not exposed to students.                                       |
| Create assignment submission                             | Own, enrolled            | No                   | No                         | Server checks enrollment, due window, late/resubmit policy, and idempotency.    |
| View submission and receipt                              | Own                      | Assigned             | Conditional                | Admin access should be exceptional and policy-controlled.                       |
| Review submission and draft grade                        | No                       | Assigned             | Conditional                | Marks range and concurrency version enforced by server.                         |
| Publish grade and feedback                               | No                       | Assigned             | Conditional                | Publication history and author should be retained.                              |
| View grades and feedback                                 | Own published            | Assigned section     | Aggregate or conditional   | Admin does not receive unrestricted private feedback by default.                |
| View calendar/deadlines/timetable                        | Own/enrolled             | Assigned             | Institution                | Date rendering uses institution timezone.                                       |
| View workload/course insight aggregates                  | Own approved             | Assigned             | Aggregate                  | Definitions and minimum group size require policy.                              |
| View academic risk                                       | Own approved fields only | Assigned students    | Aggregate by default       | Individual admin access is not assumed. Unknown/stale/unavailable are explicit. |
| Record intervention or support action                    | No                       | Conditional assigned | Conditional oversight      | P1; never an automatic punitive workflow.                                       |
| View/edit habits, personal tasks, goals, and skills      | Own                      | No                   | No                         | Private productivity data is never exposed to faculty/admin.                    |
| View achievements and reward profile                     | Own                      | No                   | Aggregate only if approved | Backend owns awards and streak calculations.                                    |
| Manage users                                             | No                       | No                   | Institution                | Role changes and deactivation require explicit confirmation and audit support.  |
| Manage departments, programs, terms, courses, sections   | No                       | No                   | Institution                | Referenced records should be archived, not silently deleted.                    |
| Manage timetable                                         | No                       | Assigned read only   | Institution                | Faculty proposal/edit rights are not assumed.                                   |
| View institution reports                                 | No                       | Assigned course only | Aggregate                  | Reports must suppress sensitive small groups if policy requires.                |
| View audit events or edit roles/permissions              | No                       | No                   | Conditional                | Optional until backend contract and policy are approved.                        |
| Use demo role switcher                                   | Demo only                | Demo only            | Demo only                  | Never included in production; visibly labelled fictional environment.           |

## Field-level privacy rules

| Data class            | Student response                               | Faculty response                         | Administrator response                                         |
| --------------------- | ---------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------- |
| Contact details       | Own only                                       | Minimum roster fields approved by policy | Institution fields needed for account management               |
| Grades and feedback   | Own published records                          | Assigned-section records                 | Aggregate by default; individual only with approved permission |
| Risk evidence         | Own supportive subset if approved              | Assigned students, approved evidence     | Aggregate by default                                           |
| Personal Studio       | Own only                                       | Never returned                           | Never returned                                                 |
| File storage metadata | Own authorized submission or enrolled resource | Assigned resources/submissions           | Policy-approved management fields                              |
| AI/model metadata     | Approved version/as-of/status                  | Approved version/as-of/evidence          | Aggregate service status; no training internals by default     |

## Frontend enforcement behavior

1. Route metadata declares allowed roles and required scope.
2. Navigation is derived from the same route metadata so unauthorized destinations do not appear.
3. A direct unauthorized navigation renders `/403` after the session is known; it does not redirect to a misleading dashboard.
4. Action visibility uses capabilities returned by the API when object state matters, for example `canResubmit`, `canPublish`, or `canOverride`.
5. A 403 response invalidates assumptions for that object and replaces the action area with a permission state; it is not retried.
6. Logout cancels requests and clears all user-scoped TanStack Query caches, transient uploads, and in-memory access credentials.
