# Backend API

NestJS 12 modular monolith using TypeScript, Prisma 7, PostgreSQL, and the Express adapter. The frontend remains a separate Vite deployable. The legacy Express API source and lockfile are retained in `../backend-legacy/` for rollback during cutover.

## Local setup

From the repository root, run `npm ci`, copy `.env.example` to `.env`, set `DATABASE_URL` and a long random `JWT_SECRET`, then run `npm run dev:api`. The API listens on port 8001 by default and uses the `/api` prefix. `CLIENT_ORIGIN` is a comma-separated exact origin allowlist. Set `GEMINI_API_KEY` to enable AI features.

Use `npm run prisma:migrate:deploy` only against a new empty database or as an explicit release step. For a database created by the previous Express service, verify the schema against `prisma/schema.prisma` and run `npm run prisma:baseline --workspace=backend` once to record `0_init` as applied. Baseline resolution does not execute SQL or recreate tables. Back up the database before cutover. Do not use `prisma db push` on shared or production databases.

`npm run seed` creates demo records idempotently, never deletes application data, and refuses production.

## API documentation

- Swagger UI: `/api/docs`
- OpenAPI JSON: `/api/openapi.json`
- Global route prefix: `/api`
- Errors retain `{ "error": { "message": "..." } }`.

Modules: auth, clients, invoices, items, payments, expenses, dashboard, reports, settings, AI, and health. Cookie authentication uses the configured `COOKIE_NAME` (`aibm_token` by default), HttpOnly JWT cookies, and credentials-enabled CORS restricted to `CLIENT_ORIGIN`. Receipt uploads are limited to 10 MiB and PDF/image MIME types. Authentication and AI endpoints have route-specific throttles.

## Useful commands

```sh
npm run start:dev --workspace=backend
npm run build --workspace=backend
npm run typecheck --workspace=backend
npm test --workspace=backend
npm run test:integration --workspace=backend
npm run prisma:validate --workspace=backend
npm run prisma:generate --workspace=backend
npm run prisma:migrate:deploy --workspace=backend
npm run openapi:generate --workspace=backend
```

Prisma migrations are applied as a release operation, before the service starts. Pull request CI creates only a disposable integration schema with `prisma db push`; it does not run migration deployment.
