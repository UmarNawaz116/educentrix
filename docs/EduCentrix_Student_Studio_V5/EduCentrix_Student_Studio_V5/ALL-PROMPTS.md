# 00-theme-repair — Theme integrity and accessibility

## Audit finding
P0: mixed light/dark shell and illegible calendar; fix globally before any page work.

## Page-specific implementation
Trace the actual theme provider, root attributes/classes, Tailwind dark selector, CSS variable cascade, localStorage migrations, portal containers, chart SVG styles and inherited foregrounds. Establish one resolved appearance and one accent source of truth, including login before authentication. Inspect computed styles, not just source. Replace hardcoded foreground/background pairs in affected components with semantic tokens; include canvas, shell, panel, elevated, text, muted, border, field, placeholder, focus, selected, hover, disabled, chart axis/grid/tooltip, calendar cell/event, popover and status pairs. Define independent light/night palettes and all four coordinated accents; preserve existing preference values and migration compatibility. Light: pearl #F5F3FC, porcelain #FFFFFF, ink #17182B, secondary #53546B, lavender #E9E2FF, glacier #DCEEFF, jade #DDF4EB, peach #FCE3D3, champagne #FFF0CC. Night: canvas #12111E, shell #1B192A, surface #252239, elevated #33294C, text #F5F2FF, muted #B8B3CD. Primary accents Aurora #5941C8, Ocean #075E83, Jade #086B57, Rose #85329C; luminous dark accents #BBA7FF/#83DDF2/#72E3BD/#E9A9F0 respectively. Treat colors as starting tokens; verify contrast on actual composited surfaces. Keep semantic warning/error/success independent. Use light-mode pastel fields and warm shadows, not a dark shell with white cards; avoid opacity on parent text containers. Fix theme transition without flashes, system preference listener, cross-route persistence, modal portals and native form color-scheme. Test 4 accents x 2 appearances on every discovered student route, login and shared overlays; system mode, 200% zoom, high contrast, font scaling and reduced transparency. WCAG AA 4.5:1 normal text, 3:1 large text and meaningful control boundaries. Produce a matrix of screenshots, computed contrast checks and defects fixed. Do not begin page redesign until this gate passes.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 01-shared-motion — Shared materials, motion and typography

## Audit finding
Repeated cloudy gradients and weak motion/typographic hierarchy.

## Page-specific implementation
Audit current primitives and reuse them; do not add a competing system. Define Manrope display 28–34/1.18, headings 20–24/1.25, Inter body 14–16/1.5, labels 12–14/1.4, tabular numbers 26–34; scale with user preferences. Define 4/8/12/16/24/32 spacing, 16–24px panel radii, 28–32px shell, rounded glass controls. Create optical edge highlight (top specular, soft lower edge, masked border, pointer CSS variables), contact shadow and ambient gradient; use opaque reading surfaces. Create reusable PageFrame, PageHero, GraphicSlot, ChartFrame, ScrollReveal, HoverDepth, ProgressRing, SegmentedBar, StatusPill, EmptyState, form/field primitives or adapt existing equivalents. Scroll reveal 12–18px/400–550ms once per visit; reversible decorative parallax ±12px driven by actual scroll container; sticky glass header and progress indicator only where useful. Animate bars from zero on first intersection (450–750ms), rings stroke-dashoffset from zero, counters on meaningful changes; subsequent scroll does not hide information or endlessly restart charts. Hover 150–220ms color/gloss/2px lift, press 90–120ms scale .98, popover 180–260ms origin-aware. Graphics float 4–7s with pause control for persistent motion; no text movement, scroll hijacking, or full-shell bobbing. Reduced motion makes values instantly visible; touch/keyboard alternatives, no pointer-event interception, offscreen pause and hidden-tab pause. Use existing Motion/CSS/SVG; only isolated lazy WebGL where meaningful, static fallback. Verify real scroll down/up, hover, click, theme and motion via browser; check performance and no layout shift.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 02-login — Immersive authentication

## Audit finding
Artwork bounded in left panel; isolated dark form; motion and guest appearance controls requested.

## Page-specific implementation
Build a single immersive full-viewport environment, not two background slabs. Reuse approved knowledge-universe artwork as a full-bleed environment with feathered mask, layered aurora gradients and a readable scrim beneath form. Remove vertical dividing line and rectangular image edges. On desktop place artwork focal point left 50–60%, form right 38–42% (max width 440px), both within one shared atmosphere. Use isolated crystal layers, orbital SVG lines, slow geometric drift and soft moving reflections behind form; never animate the credential text. Glass form with readable backing, distinct title, labeled email/password, accessible show/hide, recovery, sign-in loading/error, compact demo roles. Top corner guest appearance picker with four themes and day/night/system; persist without account and reconcile with authenticated preference safely. Light variant pearl/lilac/cyan scene with darker ink form, night midnight/crystal. Mobile single column with compact graphical header and stable fields. Preserve auth adapter, demo fixtures and role guards; no fake OAuth. Test invalid/valid credentials for all roles, session refresh/logout, keyboard, guest theme persistence, recovery links, asset loading and actual HTTP URL. Verify no rectangular artwork seam and no field readability failures.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 03-dashboard — Student dashboard precision polish

## Audit finding
Clipped focus headline, shallow course art, partial light mode.

## Page-specific implementation
Do not rebuild the approved dashboard. Inspect the actual next-focus hero; eliminate fixed-height/clamp/overflow clipping, use responsive grid, min-width:0, natural wrapping and dynamic content height; artwork must not overlap text. Keep compact hero but allow growth at 200% zoom and long text. Preserve floating book. Adjust course art to 16:7 or 16:8 region with object-position and containment; preserve full subject silhouette, no distorted images. Make metric compositions differentiated: course count, academic progress ring, deadline strip, warm streak sequence. Reuse actual metrics; no invented history. Align calendar and course grid, improve text sizes and action discoverability, add authorized academic wellbeing/risk summary link only after phase 11. Verify customization, hidden widgets, all course links, deadlines, no clipping at 320/390/768/1024/1440/1920 and long names. Test all themes and dashboard baseline after changes.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 04-courses — My Courses illustrated library

## Audit finding
Catalog uses generic graphic covers instead of dashboard subject art.

## Page-specific implementation
Create compact title/semester toolbar, search/filter/sort and grid/list toggle, 2–3 column responsive illustrated cards and a useful semester context panel. Reuse one canonical subject-art mapping shared with dashboard; generate missing assets matching real course titles only. Use lavender FYP, glacier HCI, jade cloud, champagne/peach entrepreneurship as appropriate to existing mapping. Card image region 16:8, meaningful course code/title/instructor/section, progress and next action. Glass filter controls, soft hover artwork movement, animated progress on entry; no giant banner. Preserve enrollment scope, semester filtering, accessible list view, loading/error/empty and navigation to every course. Test grid/list parity and reload; never invent enrollment or progress.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 05-course-detail — Course overview and announcements

## Audit finding
Course detail was not fully demonstrated; inspect active routes, not assumed broken.

## Page-specific implementation
Design a compact subject-specific hero with course artwork and contextual faculty/section metadata; animated accessible tabs for overview, resources, assignments, quiz records and announcements as supported. Main column next actions, module summaries and published notices; side column course context and upcoming dates. Use original subject art and readable porcelain/obsidian content. Avoid duplicate headings and decorative placeholders. Verify dashboard/catalog deep links for each enrolled course, valid/invalid IDs, unauthorized access, announcements and assessment links. Respect course permissions and existing API contracts.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 06-materials — Course materials and resource viewer

## Audit finding
Not demonstrated in latest recording; verify completeness and visual consistency.

## Page-specific implementation
Build a visual academic library: week/topic groups, file-type graphics, compact search/filter, resource metadata, readable title and download/preview actions. Use a document-viewer layout with stable reading surface and glass toolbar; supported PDF/image/media previews, unsupported download fallback, loading, missing and permission states. Preserve file URLs and upload contracts, no invented resources. Add subtle animated group expansion, no motion inside reading documents. Test preview/download, filename wrapping, errors and keyboard navigation.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 07-assignments — Assignment Center

## Audit finding
Generic cards and repetitive low-information list rows.

## Page-specific implementation
Create a compact task command center with status segmented tabs, search/course/sort filters, next deadline timeline, distinct summary cards and completion ring only from real counts. Use a horizontal capsule chart for submitted/pending/graded counts; distinguish overdue/late rules. Assessment cards show title, course art thumbnail, deadline, marks if supplied, status and clear action. Group by actionable status or date, provide useful empty state. Add subtle card reveal, status transitions and chart entry from zero. Preserve real mock records, correct due dates, all filters/deep links and permissions. Test every status, date boundary, empty and error.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 08-submission — Assignment details and submissions

## Audit finding
Not fully shown; user reports basic submission forms.

## Page-specific implementation
Build a content/context split: instructions and attachments left, submission state/deadline/rubric right. Create a premium form with labeled sections, accessible drag/drop, file chips, preview/removal, actual upload progress, draft saving where supported, submit confirmation, receipt and published feedback. Use animated ring/bar driven by upload progress (indeterminate if unknown); success animation only after confirmed response. Validate type/size, retry, late/resubmission rules, duplicate prevention and unsaved changes. Do not invent APIs or fake upload completion. Verify shared mock submission persists and faculty can see it; preserve existing data contract.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 09-quizzes — Quiz records

## Audit finding
Student quiz route not demonstrated; verify actual navigation and scope.

## Page-specific implementation
Create a quiz record studio with upcoming/completed/result status, term/course filters, compact date timeline, score cards and accurate per-quiz score ring when published. Show missing/unpublished distinct from zero, instructions and maximum marks if supplied. No fake exam engine. Use subject thumbnails and subtle chart reveals. Test filters, results, permissions, error states and links to course/calendar.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 10-gradebook — Gradebook and academic progress

## Audit finding
Sparse gradebook and thin progress tracks.

## Page-specific implementation
Treat gradebook and progress as distinct routes; implement gradebook first, then progress within separate commits. Gradebook: summary for published results, weighted breakdown only when supported, filterable assessment list/matrix, feedback drawer, clear score/max and unpublished/missing/zero states. Progress: course-colored segmented capsule bars with exact labels, semester ring with defined denominator, optional historical area graph ONLY with actual dated records; no fake trends. Animate bars/rings from zero on first view and on actual data change; maintain final values on re-entry. Use accessible data tables, keyboard tooltips, readable axes in all themes. Do not imply an official GPA without API. Test score consistency and draft marks hidden, publication visible, insufficient data and 200% zoom.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 11-student-risk — Academic wellbeing / student risk detector

## Audit finding
Student risk UI not visible; user requests own-record access as an extension.

## Page-specific implementation
Check the proposal and agreed AI contract. Add a student-facing Academic Wellbeing route and dashboard entry showing ONLY the student's own permitted risk assessment, if authorized; if the contract has not approved student disclosure, show neutral academic support indicators from permitted own records and an explicit unavailable state, document required approval. Never expose peer records or faculty-only explanations. API-driven Low/Medium/High, insufficient data, pending, stale and service unavailable; never map missing data to Low. Show last evaluation, approved contributing indicators and actionable support links; avoid stigmatizing labels, deterministic mock fixtures clearly marked, no risk prediction calculation in frontend. Use calm knowledge-network art, semantic risk colors plus text, accessible charts only from supplied data; no invented confidence. Test six states, own-record permissions, stale/missing and error; document proposed endpoint and backend/AI teammate dependency.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 12-calendar — Calendar and timetable

## Audit finding
Repeated teal panels; event and grid contrast needs repair.

## Page-specific implementation
Build month/week/agenda controls with accessible animated selection, institution timezone, date context and course colors. Use neutral grid surfaces with discrete pastel event chips, not gradient on every cell. Week time grid with readable times, selected day agenda and deadline context; mobile agenda first. Event text foreground chosen from semantic color pair; distinguish today/selected/weekend/outside month and urgency with text. Smooth month direction transition 180–260ms, event popovers, optional decorative calendar graphic outside grid. Ensure deadline dates match assignments and personal planner; verify all-day handling, timezones, navigation, event deep links, 200% zoom and all eight appearance combinations.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 13-personal — Personal Space overview

## Audit finding
Heatmap dominates; goals/planner/rewards little prominence.

## Page-specific implementation
Create a personal productivity bento: compact today hero with original jade/lavender illustration, today's tasks, next academic deadline, habit consistency, weekly plan, goals and skill milestones, XP/achievement snapshot. Provide visible subnavigation to each implemented feature rather than hiding them below heatmap. Use actual private mock records, not invented metrics. Add differentiated color families and animated progress; avoid exposing personal data to faculty. Test all links and empty states, shared deadlines and privacy.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 14-habits — Habit tracker and 90-day heatmap

## Audit finding
Weak heatmap legend and visual hierarchy; verify 90 days.

## Page-specific implementation
Design habit cards with category art, completion control, streak and today's status. Show exact rolling 90 calendar days in an accessible heatmap with date tooltip, meaningful legend and completed/not-completed/no-data distinction; mobile compact horizontally scrollable region with labels. Create/edit/archive and completion history as supported, connect mock persistence and reward events. Animate completed cells and streak progress once; no duplicate reward. Test 90 dates, timezone, duplicate completion, reload, keyboard and empty/failure.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 15-planner — Weekly planner

## Audit finding
Planner appears secondary; inspect full route.

## Page-specific implementation
Build weekly calendar/task workspace with day lanes, priority chips, academic deadlines from shared data and editable personal tasks; distinguish noneditable academic commitments. Create/edit/complete/reschedule using accessible controls, optional drag/drop with keyboard equivalent. Use jade/pearl with course-color chips, compact illustrated empty state, smooth task movement and completion. Test synchronized deadlines, persistence, conflict and error states.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 16-goals — Goals and skills

## Audit finding
Goals and skills not demonstrated as full workflows.

## Page-specific implementation
Create separate goals and skills views if routes exist; goal cards with milestone paths, target dates and progress, skill cards with categories and progress history where supplied. Create/edit/archive/milestone completion according to contract, do not infer skills from grades. Use original crystal milestone artwork, animated progress from actual values, private data and clear empty states. Test create/edit/complete, reload and validation.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 17-achievements — XP, streaks and achievement studio

## Audit finding
Not shown; proposal requires gamification.

## Page-specific implementation
Build an original trophy collection using approved champagne crystal trophy and cohesive badge assets. Show actual XP, levels, streaks, locked/unlocked badges, details and earned dates; no fabricated rewards or passive clicking incentives. Use one selected interactive 3D badge if available; otherwise animated rendered graphic clearly distinguished from live model. Lazy load, static fallback, pause controls and reduced motion. Celebrate new confirmed rewards once, not on every reload. Test reward updates, duplicate prevention, persistence and all states.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 18-campus — Student Campus Notice Board

## Audit finding
Student events route not demonstrated; proposal requires dedicated filterable page.

## Page-specific implementation
Create editorial event cards with original/authorized artwork, category filters, dates, venue, organizer, detail page and calendar action where supported. Use published shared admin feed, honor audiences and cancellation/archive status; no invented event or registration action. Animate filter changes and event art subtly. Test admin-published event visibility, categories, detail links, notification integration and cancellation.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 19-notifications — Notification center

## Audit finding
Notification workflow not demonstrated; verify shared unread state.

## Page-specific implementation
Implement/repair glass bell popover and full inbox; separate academic and campus categories, actual unread counter, read/all-read, filters, deep links, preference controls. Use shared mock notification feed; five-day and two-day unsubmitted assignment fixtures, campus publication notification. No frontend cron or fake real delivery. Animate arrival once, focus/escape behavior, readable states. Test header/full-page synchronization, persistence, cross-role event and grade publication where supported.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 20-settings — Appearance Studio and profile

## Audit finding
Mixed preview and app appearance; basic settings controls.

## Page-specific implementation
Use the repaired semantic theme system, not another theme implementation. Create miniature live theme previews for all four accents, day/night/system controls, high contrast, font size, reduced motion/transparency, widget visibility and reset. Group profile/account settings and supported notification preferences; preserve actual account permissions and API. Preview reflects actual tokens, not screenshot colors. Test immediate theme and widget changes without reload, persistence after refresh/relogin, guest-to-user preference reconciliation, keyboard and contrast. Do not change authentication logic.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.


---

# 21-student-acceptance — Student portal release gate

## Audit finding
Repeated regressions require evidence before faculty work.

## Page-specific implementation
Audit every actual student route and all supported subroutes, map proposal requirements to code/tests, identify optional additions separately. Test all four themes x day/night on every route; system appearance, high contrast, zoom, font scaling, reduced motion/transparency. Desktop 1440x900, 390x844, 768 tablet plus 320/1024/1920 overflow checks. Test three role logins, dashboard data, refresh/logout, student course access, submission and grade visibility, 90-day heatmap, planner deadlines, gamification, campus notices and notification states. Verify student risk own-record access only if authorized. Run configured lint/typecheck/unit/E2E/build and accessibility checks; inspect actual browser console/network. Capture deterministic visual regression baselines (freeze time/motion for screenshots, test animation separately), preserve stable branch, no force push. Record unresolved backend/AI blockers honestly. Defer faculty/admin redesign; keep their audit backlog. Do not claim production ready or SUS results without evidence.

# Permanent execution contract
Read AGENTS.md, existing Liquid Aurora design system, proposal, current route inventory, and this folder's references. Apply existing project and installed design/motion/browser skills; no new libraries unless justified. Work on the current frontend development branch; preserve the verified stable checkpoint, teammate code, existing API contracts and authentication. Inspect actual router and component paths before edits. Use the verified HTTP development/demo launch procedure, never file://. Capture baseline at 1440x900 with deterministic demo records. Implement this phase only, do not just plan. Do not replace the established design system or approved assets. Use original art from the repository; existing references are inspiration, never full-page screenshot implementations. Reuse shared semantic theme and motion primitives. Every action must perform its intended operation; preserve existing behavior and add only supported functionality. Include loading, empty, error, success, disabled, validation, permission and retry states where applicable. Do not fake data, analytics, AI results or test output. Mock changes must remain contract-backed and shared across roles; production auth must not use demo bypass.

# Mandatory finish gate
Open actual browser, inspect baseline and revised screenshots, make a targeted correction pass. Verify day/night for all four themes on touched routes, desktop/mobile/tablet, focus, contrast and reduced motion; test actual scroll/hover/click/keyboard (not just screenshots). No clipping, overlapping text or horizontal overflow. Test all three demo logins and dashboard rendering after each phase. Run relevant configured lint/typecheck/unit/E2E/build and accessibility checks; do not weaken tests or suppress errors. Report exact URL, changed files, before/after screenshots, test counts and limitations. Update traceability and phase status. Commit only reviewed intended changes after gate passes; never alter stable branch or teammates' work. Stop if a regression remains; fix it before proceeding.
