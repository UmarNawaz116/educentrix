# Deferred backend integration

Phase 00 intentionally does not change live endpoint routing, backend controllers, database tables, or AI algorithms. The MSW contract continues to satisfy the existing frontend workflows so the demo remains independently runnable.

The current evidence matrix is retained in [`functional-completion/API-COMPATIBILITY-MATRIX.md`](functional-completion/API-COMPATIBILITY-MATRIX.md). Known route/contract gaps include:

- courses and sections: frontend generic/course-oriented paths versus backend role-scoped student/teacher paths;
- materials and submissions: frontend course/assessment adapters versus section-scoped materials and singular student submission routes;
- grades and progress: frontend `/me/grades` expectations versus backend progress/grade-write routes;
- scheduler and risk: frontend generic surfaces versus section-scoped backend routes;
- planner/tasks, habits, calendar, notifications, and gamification: differing route families or missing registered backend routes.

These are handoff items, not bugs to solve by adding client-side business logic. Future integration should replace or extend feature adapters after the team approves a versioned OpenAPI contract, response envelopes, role scope, pagination, session behavior, error semantics, file transport, and AI evidence policy. No silent fallback from API authentication to demo authentication is permitted.

