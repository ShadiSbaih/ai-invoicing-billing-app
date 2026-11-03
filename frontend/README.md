# Frontend

React 19 + TypeScript + Vite application. App source is strict TypeScript (`.ts` / `.tsx`); API calls go through the Axios adapters in `src/api/` and use cookie credentials.

## Development

From the repository root, run `npm ci`, start the Nest API with `npm run dev:api`, then run `npm run dev`. Vite serves port 5173 and proxies `/api` to `http://localhost:8001`; set `VITE_API_TARGET` to use another API origin.

Build independently with `npm run build --workspace=frontend`. Set the API origin at deploy time using the frontend host's `/api` reverse proxy or Vite's `VITE_API_TARGET` where applicable. Configure the API's `CLIENT_ORIGIN` to allow the deployed frontend origin and credentials.

## API types

The Nest API generates OpenAPI at `backend/.generated/openapi.json`. Generate frontend OpenAPI types with `npm run api:types` from the repository root. The generated file is `src/api/generated/openapi.ts`; `npm run api:types:check` verifies it has no drift. Feature-specific Axios adapters remain the frontend boundary and retain the established request and response shapes.

## Checks

```sh
npm run lint --workspace=frontend
npm run typecheck --workspace=frontend
npm test --workspace=frontend
npm run build --workspace=frontend
```
