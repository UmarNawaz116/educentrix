# Tooling cookbook (use CLI, do not invent from scratch)

Use these recipes unless Abdullah approves a change.

## Package manager
```bash
# from repo root always for workspace installs
npm install
npm install <pkg> -w @educentrix/api
npm install <pkg> -w @educentrix/web
npm install <pkg> -w @educentrix/shared
```

## TypeScript build / run
```bash
# API
npm run dev -w @educentrix/api
# suggested script: "dev": "tsx watch src/index.ts"

# Web
npm run dev -w @educentrix/web

# Shared
npm run build -w @educentrix/shared
```

## Sequelize CLI
From `apps/api`:
```bash
npx sequelize-cli init
npx sequelize-cli model:generate --name User --attributes email:string,passwordHash:string,role:string
npx sequelize-cli migration:generate --name add-something
npx sequelize-cli db:migrate
npx sequelize-cli db:migrate:undo
npx sequelize-cli seed:generate --name demo-users
npx sequelize-cli db:seed:all
npx sequelize-cli db:seed:undo:all
```

## Swagger (Express)
Install (if not already):
```bash
npm install swagger-ui-express swagger-jsdoc -w @educentrix/api
npm install -D @types/swagger-ui-express @types/swagger-jsdoc -w @educentrix/api
```

Mount at `/api/docs`. Keep OpenAPI snippets above routes with `swagger-jsdoc` annotations. Do not handcraft a giant static YAML unless exporting later.

## Vite React app
```bash
npm create vite@latest apps/web -- --template react-ts
```

## Tailwind (Vite)
```bash
npm install -D tailwindcss @tailwindcss/vite -w @educentrix/web
```
Then enable the Vite plugin per current Tailwind docs.

## Auth libraries
```bash
npm install bcrypt jsonwebtoken -w @educentrix/api
npm install -D @types/bcrypt @types/jsonwebtoken -w @educentrix/api
```

## Uploads + Cloudinary
```bash
npm install multer cloudinary -w @educentrix/api
npm install -D @types/multer -w @educentrix/api
```

## Cron
```bash
npm install node-cron -w @educentrix/api
```

## Testing
```bash
# API
npm install -D jest ts-jest @types/jest supertest @types/supertest -w @educentrix/api
npx ts-jest config:init

# Web
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom -w @educentrix/web
```

## Graphify
```bash
pip install graphifyy
graphify update intern-context
graphify update supervisor-context
graphify query "question here" --graph graphify-out/intern/graph.json
```

## Smoke
```bash
./scripts/smoke-clear.sh
./scripts/smoke.sh
```

## Docker (later weeks only)
```bash
# when Abdullah asks for containerization
docker init   # if available, or use provided Dockerfile templates
docker compose up --build
```

## Rules
1. Prefer `npx <official-cli>` over copy-pasting blog boilerplate.
2. Prefer workspace-aware `npm install -w`.
3. After adding a tool, mention it in the module PR note and in `intern-context`.
4. Do not add AI/ML packages on this track.
