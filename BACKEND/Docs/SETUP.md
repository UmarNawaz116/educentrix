# Setup guide (CLI first)

Follow this in order on a clean machine. Prefer the exact commands below.

## 1) Core runtimes
```bash
# Node 20 LTS (recommended)
node -v   # expect v20.x
npm -v

# PostgreSQL 16+
psql --version

# Git
git --version
```

If Node is missing (macOS with Homebrew):
```bash
brew install node@20
brew link --overwrite --force node@20
```

If PostgreSQL is missing:
```bash
brew install postgresql@16
brew services start postgresql@16
createdb educentrix_dev
```

## 2) Graphify (context transfer)
```bash
pip install graphifyy
# or, if you already have the CLI:
graphify --help

# optional Cursor skill install
graphify install --platform cursor
```

Verify:
```bash
graphify query "What modules are in scope?" --graph graphify-out/intern/graph.json
```

## 3) Clone / open this context repo
This repository currently holds docs, prompts, and Graphify contexts. Application code will be scaffolded into the same monorepo root (or a sibling app repo if Abdullah decides). Default assumption: **scaffold into this repo root**.

## 4) Scaffold monorepo (once)
From repo root:
```bash
npm init -y
npm pkg set name=educentrix
npm pkg set private=true
npm pkg set workspaces='["apps/*","packages/*"]'

mkdir -p apps packages scripts prompts Docs
```

### Shared package
```bash
mkdir -p packages/shared/src
cd packages/shared
npm init -y
npm pkg set name=@educentrix/shared
npm pkg set main=dist/index.js
npm pkg set types=dist/index.d.ts
npm install zod
npm install -D typescript
npx tsc --init --rootDir src --outDir dist --declaration --module NodeNext --moduleResolution NodeNext --target ES2022
```

Create `packages/shared/src/index.ts` exporting schemas (start empty with a placeholder `HealthResponse` schema).

### API app (Express + TS)
```bash
mkdir -p apps/api/src
cd apps/api
npm init -y
npm pkg set name=@educentrix/api
npm install express cors dotenv bcrypt jsonwebtoken zod sequelize pg pg-hstore multer cloudinary node-cron swagger-ui-express swagger-jsdoc
npm install -D typescript tsx @types/node @types/express @types/cors @types/bcrypt @types/jsonwebtoken @types/multer @types/swagger-ui-express @types/swagger-jsdoc nodemon jest @types/jest ts-jest supertest @types/supertest sequelize-cli
npx tsc --init --rootDir src --outDir dist --esModuleInterop --module NodeNext --moduleResolution NodeNext --target ES2022
npm install @educentrix/shared@*
```

Init Sequelize CLI (from `apps/api`):
```bash
npx sequelize-cli init
```

### Web app (Vite React TS + Tailwind)
From repo root:
```bash
npm create vite@latest apps/web -- --template react-ts
cd apps/web
npm install
npm install axios
npm install @educentrix/shared@*
npm install -D tailwindcss @tailwindcss/vite
```

Follow current Tailwind Vite plugin docs (CLI-generated config). Keep it CLI-driven; do not hand-copy outdated Tailwind v3 tutorials if the scaffold installs v4.

## 5) Environment files
Create `apps/api/.env` (never commit):
```bash
NODE_ENV=development
PORT=4000
WEB_ORIGIN=http://localhost:5173
DATABASE_URL=postgres://localhost:5432/educentrix_dev
JWT_SECRET=replace-me
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Create `apps/web/.env`:
```bash
VITE_API_URL=http://localhost:4000
```
Use `apps/web/.env.example` as the local template.

Add to root `.gitignore`:
```gitignore
node_modules/
dist/
.env
apps/*/.env
coverage/
```

## 6) Smoke scripts
Add executable scripts (details in `SMOKE_TESTS.md`):
```bash
chmod +x scripts/smoke.sh scripts/smoke-clear.sh
```

## 7) First green bar
```bash
# start postgres if needed
brew services start postgresql@16

# clear and smoke
./scripts/smoke-clear.sh
./scripts/smoke.sh
```

## 8) Copilot setup
1. Open this repo in VS Code / Copilot-enabled IDE.
2. Paste `COPILOT_INSTRUCTIONS.md` into Copilot custom instructions.
3. When working a module, paste the matching file from `prompts/<module>/`.

## Done when
- Workspaces install with `npm install` from root.
- API health endpoint responds.
- Swagger UI loads.
- `./scripts/smoke.sh` exits 0 for foundation checks.
