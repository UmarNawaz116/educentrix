# Functional Completion Program

This directory is the permanent operating record for completing EduCentrix frontend functionality and preparing it for live backend integration. It is initialized from the current repository, the final proposal available under `BACKEND/Docs`, the requirements traceability matrix, the proposed OpenAPI contract, the demo contract, the Liquid Aurora design system, the Student Studio and Page Studio records, existing tests, and the checked-in backend reference tree.

## Scope

The frontend team owns React routes, typed adapters, runtime validation, query state, demo handlers, accessible workflows, browser evidence, and integration documentation. The backend remains authoritative for authentication, authorization, academic records, grading, scheduler decisions, risk results, notifications, persistence, and file storage.

## Operating rules

- Keep demo and live API modes explicit and separate.
- Do not calculate grades, risk, scheduler recommendations, rewards, reminders, or other authoritative results in the browser.
- Do not silently replace a live API failure with fictional data.
- Treat `contracts/openapi.proposed.yaml` as proposed until backend owners approve the live contract.
- Treat `BACKEND` as read-only reference material for this frontend task.
- A backlog item is complete only when implementation, contract evidence, state coverage, automated checks, browser evidence, and traceability updates are recorded.

## Program records

- [Permanent backlog](./BACKLOG.md)
- [API compatibility matrix](./API-COMPATIBILITY-MATRIX.md)
- [Integration decisions](./INTEGRATION-DECISIONS.md)
- [Backend handoff requirements](./BACKEND-HANDOFF.md)
- [Initialization verification evidence](./VERIFICATION-EVIDENCE.md)

## Initialization status

Initialization is complete. No feature implementation phase was started in this task. The next phase must begin with an approved contract slice, starting with administrator account and academic-structure management or with assessment/submission integration, depending on backend owner priority.
