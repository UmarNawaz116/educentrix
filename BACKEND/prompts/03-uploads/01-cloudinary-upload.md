# Prompt: Cloudinary file uploads

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`. Academic Hub auth must work.

## Goal
Add authenticated file upload support:
- `POST /api/uploads` with multer
- Upload to Cloudinary
- Return secure URL + public id
- Optional attach URL to assignment/material record
- Shared response schema in `packages/shared`
- Reject missing auth
- Swagger + smoke cases

## Constraints
- Install with npm workspace CLI (`multer`, `cloudinary`).
- Read Cloudinary creds from env.
- If credentials are missing, implement a clearly named `localMockUpload` adapter behind the same service interface and document how to enable it for smoke (feature flag / env). Ask before inventing a second public API.
- No AI features.

## Acceptance checks
1. Authenticated upload returns URL.
2. Unauthenticated upload is 401.
3. Smoke covers upload success + auth failure.
4. Intern-context note includes env vars required.

## Deliverable format
Commands, env keys, files changed, curl with multipart example, smoke updates.
