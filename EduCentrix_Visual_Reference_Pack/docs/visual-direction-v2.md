# EduCentrix — Visual Direction v2

Status: proposed visual override for the existing frontend. Preserve FYP requirements, working flows, routes, API contracts, tests and role permissions. Do not reinitialize the project. If existing design guidance conflicts with this visual direction, reconcile the visual guidance only. References are inspiration, not deployable assets. Do not copy logos, branded artwork or irrelevant functionality.

## Reference index (all 12 supplied images)
- `design-references/01-e-class-violet-workspace.webp`
- `design-references/02-eduzen-metrics.webp`
- `design-references/03-zenius-teal-layout.webp`
- `design-references/04-robotics-dark-graphics.webp`
- `design-references/05-nova-authentication.webp`
- `design-references/06-vagon-3d-authentication.webp`
- `design-references/07-glass-orbs.webp`
- `design-references/08-edtech-dark-courses.webp`
- `design-references/09-ai-discover-atmosphere.webp`
- `design-references/10-lumilearn-light-dashboard.webp`
- `design-references/11-sapphire-dark-dashboard.webp`
- `design-references/12-pastel-bento-dashboard.webp`

## Art direction
Premium Academic Studio: Apple-inspired craft, confident violet and indigo, subtle translucent materials, luminous 3D academic illustrations, asymmetric editorial bento layouts, readable charts and purposeful interaction. Light default: 10 and 02 for composition, 09 for atmospheric surfaces, 01 and 12 for color distribution. Dark: 11 for material/contrast, 08 for course graphics, 04 for selective chart accents. Authentication: 05 for layout, 06 for 3D, 07 for background depth only. 03 informs Ocean/Forest layouts and accents. Do not mix styles randomly.

## Proposed tokens (verify contrast in actual UI)
Light canvas #F4F3FA; surface #FFFFFF; tinted surface #EFEDFA; ink #17182B; muted #55576D; border #E4E2EE; primary #5740D6; vivid violet #7357F5 (decorative or tested pairing); dark indigo #3625A5; teal #0F766E; gold #F5BD55 (decorative). Course art: lavender #E8E1FF, aqua #D9F3EE, peach #FFE4D2, sky #DDEBFF. Dark canvas #151321; sidebar #1D1A2D; surface #252137; raised #302A45; ink #F5F2FF; muted #B8B3CD; border #423B55; violet #AE95FF. Keep four required themes, light/dark/system, high contrast, font scale, reduced motion, persisted preferences. Semantic status colors independent of accent. Never use pale text on pale surfaces.

## Desktop target
1440x900 reference viewport. Sidebar 224–240px; content padding 24–28px; gap 16–20px; header 64px. Main grid 12 columns, roughly 8+4 with contextual calendar/agenda rail. Greeting + useful priority action, graphic hero about 150–190px high, compact metrics, 3 distinct course artworks, academic trend chart, deadlines, habits/XP and campus. Content may scroll; do not squeeze text or hide compulsory content. Body 14–16px, headings 28–32px, card headings 15–18px. Inter/Manrope as previously selected. Cards 16–22px, inputs/buttons 10–14px, one consistent border/shadow system. Desktop, tablet, mobile adapt layouts; mobile prioritizes agenda/deadlines/courses.

## Motion contract
Use existing compatible Motion for React or add it after checking dependencies; CSS transitions for simple effects, SVG for charts/illustration animation, one lazy 3D feature using React Three Fiber/Drei only if needed. MotionConfig reducedMotion="user" plus app preference and explicit handling for decorative loops. Hover 150–180ms, press 90–120ms, tabs 200–260ms, dialog/page 220–320ms, progress 500–800ms, theme 200–300ms. Reveal short stagger only on first relevant entry. No scroll hijacking, no mandatory intro, no cursor-following on touch, no motion blocking controls. Continuous art motion only on suitable surfaces, pause offscreen/hidden and provide pause/static alternatives. Keep essential information static and available without animation. No global glass blur or heavy canvas behind every screen.

## Visual quality gate
Capture before/after real app screenshots at 1440x900 and 390x844, tablet 768px and dark mode; use screenshot references for composition not pixel comparison between unrelated apps. Verify real charts, functional controls, no horizontal overflow, contrast, reduced-motion behavior, console/network errors and existing tests. Use deterministic fixtures for visual regression. Human approval of flagship screen before applying style to all modules. Do not claim production readiness from screenshots or passing tests alone.
