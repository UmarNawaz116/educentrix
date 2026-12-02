# EduCentrix frontend instructions

## Scope and boundaries

EduCentrix is a university academic-management frontend for Student, Faculty, and Administrator roles. It is an FYP and a prospective SaaS product. This repository owns only the React client. Do not modify backend or AI-service projects, implement server business rules, fabricate AI predictions, or present client-side role guards as security. The backend remains authoritative for authentication and authorization.

## Stack and quality bar

- Use React, Vite, strict TypeScript, Tailwind CSS, shadcn/ui, React Router, Axios, TanStack Query, React Hook Form, Zod, MSW, Recharts, Motion, Vitest, React Testing Library, and Playwright when appropriate.
- Add dependencies only when they solve a clear need. Keep code feature-based and reusable.
- Read `PRODUCT.md`, `DESIGN.md`, the relevant files under `docs/`, and any supplied API contract before feature work.
- Use the shared API client and typed schemas. Normalize API errors. Keep mock data fictional and clearly distinguish demo mode from API mode.
- Every implemented feature requires useful loading, empty, error, success, validation, responsive, keyboard, and reduced-motion states, plus proportionate automated tests.
- Run lint, typecheck, unit tests, production build, and relevant browser tests before reporting completion. Report actual results only.

## Architecture

- `src/app`: bootstrap, providers, routing, application composition, and shared shells.
- `src/features`: self-contained feature UI, model/types, schema, API hooks, and tests. Features may import from `shared`; shared code never imports features or app code.
- `src/shared`: reusable UI, utilities, configuration, and API infrastructure.
- `src/mocks`: MSW handlers and fictional fixtures, mirroring the proposed contract.
- `src/assets`: brand and static application assets. `src/styles`: semantic design tokens and global CSS.
- Use path aliases, strict types, semantic tokens, named component variants, and direct imports. Avoid `any`, duplicate primitives, raw color utilities in feature UI, and unnecessary global state.

## Design: Academic Modernism

Build calm, sophisticated, accessible operating software: rational grids, strong hierarchy, precise data presentation, restrained color, and borders before shadows. Use Manrope for headings/brand and Inter for application UI. Primary roles are Academic Indigo `#4338CA`, Midnight Navy `#15213C`, Refined Teal `#0F766E`, and canvas `#F7F8FC`.

- Support Indigo, Ocean, Forest, and Amethyst accents; light, dark, system, high-contrast, font-size, reduced-motion, and widget-visibility preferences.
- Avoid generic dashboard cards, decorative gradients, glassmorphism, excessive animation, and speculative 3D. Motion must clarify feedback and respect reduced motion.
- Keep one primary action per region. Use meaningful semantic HTML, visible labels, 44px mobile targets, focus-visible states, text alternatives, and WCAG 2.2 AA contrast.
- Treat academic-risk, grades, productivity, and personal data as privacy-sensitive. Never expose them without server-approved data and role scope.

## Workflow

1. Inspect existing components and documents before adding new ones.
2. Build only the requested feature and retain route/API placeholders until their contracts are approved.
3. Use existing shadcn components first; compose rather than reimplement primitives.
4. Inspect the running application at desktop and mobile widths. Verify keyboard flows and 200% zoom for relevant work.
5. Report files changed, verification results, contract limitations, and remaining work. Do not push, commit, or merge without explicit approval.
