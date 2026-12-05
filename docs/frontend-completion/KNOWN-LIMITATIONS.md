# Known limitations

- The proposed OpenAPI file is not evidence of a connected production backend.
- Faculty/admin route coverage is incomplete; wildcard routes currently render broad portal pages rather than every route in `docs/route-inventory.md`.
- `/search` and optional settings sections still contain placeholder handling; command-palette search is the implemented supporting path.
- Scheduler, risk, reward history, durable saved items, discussions/messaging, and profile/security mutations remain contract-dependent or deferred.
- Assignment file handling records demo metadata; it does not upload private blobs.
- No configured automated accessibility runner exists yet. Manual accessibility evidence is outstanding.
- E2E currently reports 24 passed and 15 failed; see `STATUS.md` for failure categories.
- Production build still reports large chunks: approximately 784.5 kB minified main JavaScript and 384.0 kB minified student dashboard chunk.
