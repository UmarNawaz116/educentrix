# Source architecture

- `app/` composes bootstrap, global providers, routing, and the shared shell.
- `features/` owns feature-specific API, model, UI, and validation modules. Features may depend on `shared/`, never on `app/`.
- `shared/` owns environment configuration, transport/error infrastructure, generic utilities, and shadcn primitives. It cannot import features or app composition.
- `mocks/` mirrors API boundaries with fictional deterministic MSW handlers.
- `test/` contains shared test setup and render infrastructure.
- `styles/` owns semantic design tokens and global Tailwind mappings.

Backend authorization remains authoritative. Route guards improve navigation and must never be treated as access control.
