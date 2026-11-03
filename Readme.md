# Invoicer

A billing workspace for freelancers and small businesses: clients, invoices, payments, expenses, reports, PDFs, and Gemini-assisted receipt parsing and copywriting.

## Architecture

- `frontend/`: React 19, TypeScript, Vite, React Router, TanStack Query, and the existing UI libraries. Frontend and API run and deploy independently.
- `backend/`: NestJS modular monolith, TypeScript, Prisma 7, and PostgreSQL. Feature modules cover auth, clients, invoices, items, payments, expenses, dashboard, reports, settings, AI, and health.
- `backend-legacy/`: preserved Express service for staged cutover rollback.
- Both APIs use the `/api` prefix. Nest exposes Swagger UI at `/api/docs` and JSON at `/api/openapi.json`.

## Requirements

Node.js 20.19+ (Node 22 recommended), npm, and PostgreSQL. Gemini is optional except for AI endpoints.

## Local development

1. Install the root workspaces with `npm ci`.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and a long random `JWT_SECRET`.
3. For a new, empty database, run `npm run prisma:migrate:deploy` once.
4. Run the API with `npm run dev:api` (default port 8001), then run the web app with `npm run dev` (Vite on port 5173). Vite proxies `/api` to `http://localhost:8001`; set `VITE_API_TARGET` to override it.

The active Nest service validates configuration on startup. `CLIENT_ORIGIN` accepts a comma-separated exact origin allowlist. The API sets the `aibm_token` HttpOnly cookie by default; frontend requests include credentials.

## Existing PostgreSQL databases

The checked-in `0_init` migration is a baseline for the existing schema. **Do not run it as a schema-creation migration on a database that already contains the application tables.** Back up the database, compare its tables, columns, indexes, defaults, and foreign keys with `backend/prisma/schema.prisma`, then mark the baseline applied without executing its SQL:

```sh
npm run prisma:baseline --workspace=backend
```

That command only records migration history; it does not alter business tables. Use `npm run prisma:migrate:deploy` for subsequent migrations in a controlled release step before starting the API. Never use `prisma db push` against a shared or production database; CI uses it only against a disposable PostgreSQL service.

## Data and rollback

`npm run seed` is non-destructive and refuses to run in production. Keep production user data in PostgreSQL; no migration resets or rebuilds the schema. During cutover, deploy Nest against a staging database and port first, verify API and cookie behavior, then route `/api` to Nest. Keep the previous Express deployment available until rollback is no longer needed. The source and lockfile for that service are retained in `backend-legacy/`.

## Verification

```sh
npm run prisma:validate
npm run api:types
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run build
```

The GitHub Actions pull request job runs lint, strict TypeScript checks, unit/e2e tests, PostgreSQL integration tests against a disposable service, Prisma validation/client generation, OpenAPI type drift checks, and production builds. It does not run production migrations.

## API surface

The established `/api` routes cover:

- `/auth`: register, login, logout, current user, profile, and password.
- `/clients`, `/invoices`, `/items`, `/payments`, `/expenses`.
- `/dashboard`, `/reports`, `/settings`.
- `/ai/receipt-parse`, `/ai/business-summary`, `/ai/payment-reminder`, `/ai/write-note`.
- `/health`.

JSON keeps the established snake_case database fields where used, numeric money values, response wrappers, cookie name, and `{ "error": { "message": "..." } }` error envelope. Frontend Axios adapters in `frontend/src/api/` remain the API boundary; generated OpenAPI types are in `frontend/src/api/generated/openapi.ts`.
