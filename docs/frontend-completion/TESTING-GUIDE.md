# Testing guide

Run lint, strict typecheck, unit/component tests, Playwright E2E tests, and the production build before reporting a feature complete. Use `npm run dev:mock` for deterministic browser workflows.

The current repository has Vitest and Playwright coverage, but no configured axe/Accessibility Insights command. Automated tests therefore supplement, rather than replace, manual WCAG review at 320/390/768/1024/1440/1920 CSS pixels, 200% zoom, keyboard-only operation, touch, high contrast, reduced motion, reduced transparency, and screen-reader semantics.

Report passed, failed, and skipped counts exactly. Do not convert fixture-only behavior into backend integration evidence. Browser screenshots and recordings must include their actual artifact paths.
