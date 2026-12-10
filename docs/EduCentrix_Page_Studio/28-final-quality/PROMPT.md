# 28-final-quality — Cross-platform and acceptance

Implement this phase now, not just a plan.

Read all applicable AGENTS.md, docs/liquid-aurora/DESIGN-SYSTEM.md, the educentrix-liquid-aurora skill, current route inventory and proposal traceability. Use installed frontend-design, UI/UX Pro Max, Impeccable, Apple Design, Emil Design Engineering, React best practices and browser tools. Inspect the supplied reference board and original reference images visually. The board is a composition sketch, not production artwork or a screenshot. Inspect the current route before editing. Work on this screen only; preserve current login, dashboard (unless this is phase 00), route guards, mock startup, existing APIs and teammate code. Verify current branch and save a clean checkpoint; do not force push, delete branches or stage unrelated files. Keep local demo separate from production. Use existing components and real connected mock records; do not fabricate grades, AI results or tests. If an agreed contract is missing, implement a documented mock adapter only and flag the dependency.

Visual system: use existing Aurora Violet #5941C8, Iris #896CF5, Lilac #BBA7FF, Cyan #83DDF2, Jade #72E3BD, Champagne #F3C77B, Pearl #F5F3FC, Midnight #17182B. Day: pearl/porcelain with lavender #E9E2FF, glacier #DCEEFF, jade #DDF4EB and champagne #FFF0CC. Night: #12111E canvas, #1B192A surfaces, #33294C amethyst, #193746 ocean, #203C35 emerald and #443629 bronze. Use semantic status colors independently. Reuse four themes and existing typography. Apply optical glass to floating navigation/controls/popovers, with directional glossy edge, inner highlight and contact shadow; use opaque surfaces for dense text, forms and tables. Avoid uniformly purple or gray surfaces. Use existing subject artwork or original art when truly needed; never paste a screenshot as UI.

Use native scrolling, decorative reversible scroll parallax (bounded about 12–20px), viewport reveals once, responsive header tint, pointer-local reflections, 2px hover lift and tactile press. Keep text stable, no scroll hijacking, no continuous whole-card movement. Motion/CSS/SVG first; lazy load 3D only where justified. Respect reduced motion/transparency, focus, touch, keyboard and high contrast. All controls must work. Provide loading, empty, error/retry, validation, success and permission states as applicable.

Acceptance: capture before/after at 1440x900 and 390x844, day/night and one alternate theme. Compare actual rendering against board/reference images; fix specific differences in a second pass. Test actual actions, reload/persistence, network/console and keyboard. Run configured lint, typecheck, unit/E2E and build checks; report actual failures/skips. Smoke-test all three demo logins and dashboards from the verified HTTP server; never open index.html directly. Update traceability and status. Stop after this screen; do not redesign unrelated pages. Report route, files, screenshots, test evidence and remaining limitations. Do not claim visual approval.

## Page composition
Responsive layouts and navigation; Accessibility and workflow verification; Evidence and integration handoff

## Functional scope
Audit every route, optional PWA/offline, performance, WCAG 2.2 AA target, real backend integration guide, test evidence and SUS procedure.

## Page-specific motion
Audit all motion and transparency, pause offscreen, native scroll.

## Required workflow tests
All critical cross-role flows, ten scheduler cases, ninety-day heatmap, five/two-day reminders, four themes, SUS target 70 with minimum five actual students (do not fabricate).

## Visual references
Open reference-board.png and the original images in this folder. Use the actual current application screenshot as the final baseline.
