# Invoicer

## AI-Powered Invoice & Billing Manager

Invoicer is a full-stack billing workspace for freelancers, agencies, and small businesses. It brings invoicing, client management, payment tracking, expense recording, financial reporting, and AI-assisted workflows into one focused application.

The project is built as a decoupled React frontend and Express REST API backed by PostgreSQL. Google Gemini provides optional assistance for receipt extraction, payment reminders, business summaries, and invoice copywriting.

![Git Flow branching and release architecture](./docs/git-flow-diagram.png)

## Contents

- [Product capabilities](#product-capabilities)
- [Application architecture](#application-architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Demo data](#demo-data)
- [API overview](#api-overview)
- [Frontend integration status](#frontend-integration-status)
- [Development workflow](#development-workflow)
- [Security considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Product capabilities

### Billing operations

- Build invoices with reusable line items, quantities, rates, discounts, tax rates, notes, and payment terms.
- Calculate invoice subtotals, tax, discounts, and totals consistently on the server.
- Manage invoice states: `draft`, `sent`, and `paid`. Overdue invoices are derived from sent invoices whose due date has passed.
- Generate a polished PDF invoice from the invoice detail view.
- Configure company identity, invoice numbering, default currency, default tax rate, contact information, and appearance preferences.

### Client and catalog management

- Maintain a client directory with contact details, company information, notes, invoice history, billed totals, and outstanding balances.
- Store frequently used products and services in a reusable catalog for faster invoice creation.
- Open client detail views to review billing history and payment status in one place.

### Payments, expenses, and reporting

- Record full or partial payments against invoices with payment method, date, and notes.
- Reconcile invoice status automatically when recorded payments cover the invoice total.
- Track expenses by vendor, category, date, currency, and amount.
- Review dashboard metrics for revenue, outstanding receivables, overdue invoices, recent activity, and client counts.
- Analyze six-month revenue and expense trends, receivables aging, invoice status distribution, and top clients.
- Export report data as CSV from the Reports & Analytics view.

### AI-assisted workflows

Google Gemini is integrated through the backend so API credentials remain server-side.

- **Receipt and invoice extraction:** upload a PDF or supported image and extract vendor, date, amounts, and line items for invoice or expense entry.
- **Business summaries:** generate a plain-language summary of current revenue, outstanding receivables, overdue invoices, and follow-up priorities.
- **Payment reminders:** draft friendly, firm, or final-notice emails using invoice and client context.
- **Invoice copywriting:** generate service descriptions and payment terms while preparing an invoice.

### User experience

- Responsive React interface with protected application routes.
- Light and dark themes backed by a shared CSS token system.
- Command palette access with `Ctrl + K` for rapid navigation and common actions.
- Loading states, empty states, validation feedback, and consistent reusable UI components.

## Application architecture

```text
┌──────────────────────────┐       /api proxy        ┌──────────────────────────┐
│ React 19 + Vite frontend │ ──────────────────────▶ │ Express 5 backend        │
│ pages, hooks, contexts    │                         │ auth, validation, routes │
└──────────────────────────┘                         └─────────────┬────────────┘
                                                                    │
                                      ┌─────────────────────────────┼──────────────────────┐
                                      ▼                             ▼                      │
                           ┌──────────────────┐          ┌──────────────────┐             │
                           │ PostgreSQL / Neon│          │ Google Gemini AI│             │
                           │ persistent data  │          │ optional AI tools│             │
                           └──────────────────┘          └──────────────────┘             │
```

The Vite development server proxies `/api` requests to `http://localhost:8000`. In production, the frontend and API may be deployed independently as long as the configured origin and credentials policy allow communication between them.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, TanStack Query 5 |
| Styling and UI | Tailwind CSS 4, vanilla CSS design tokens, Framer Motion, Lucide React |
| Documents and charts | `@react-pdf/renderer`, Recharts |
| Backend | Node.js 20+, Express 5, CommonJS |
| Persistence | PostgreSQL using `pg`; Neon is supported as the hosted database provider |
| AI | Google Gemini through `@google/genai` |
| Authentication | JWT stored in an HttpOnly cookie, bcrypt password hashing |
| Validation and uploads | Zod, Multer, CORS, express-rate-limit |

## Repository structure

```text
ai-invoicing-billing-app/
├── backend/
│   ├── scripts/
│   │   ├── migrate.js             # Creates the database schema
│   │   └── seed.js                # Rebuilds the demo user's sample data
│   ├── src/
│   │   ├── config/                # Environment, database, and schema setup
│   │   ├── middleware/            # Auth, validation, uploads, errors, rate limits
│   │   ├── models/                # User and company-settings data access
│   │   ├── routes/                # REST resources and AI endpoints
│   │   ├── services/              # Gemini integration
│   │   ├── utils/                 # JWT, invoice calculations, and API errors
│   │   └── server.js              # Express application bootstrap
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/                    # Static assets and SVG icons
│   ├── src/
│   │   ├── api/                   # API adapters
│   │   ├── components/            # Shared UI, layout, auth, invoice, and dashboard UI
│   │   ├── context/               # Auth, theme, and UI state providers
│   │   ├── hooks/                 # TanStack Query hooks and mutations
│   │   ├── pages/                 # Application screens
│   │   ├── mock/                  # Local demo adapter and in-memory data
│   │   └── App.jsx                # Application entry component
│   ├── vite.config.js
│   └── package.json
├── docs/
│   └── git-flow-diagram.png
├── .gitignore
└── Readme.md
```

## Getting started

### Prerequisites

- Node.js 20 or later
- npm
- A PostgreSQL database, either local or hosted on Neon
- A Google Gemini API key for AI features

### 1. Configure and start the backend

From the repository root:

```bash
cd backend
npm install
cp .env.example .env
```

On Windows PowerShell, use the following equivalent command:

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and set at least `DATABASE_URL` and `JWT_SECRET`. Add `GEMINI_API_KEY` when AI features are required.

Initialize the schema and start the API:

```bash
npm run migrate
npm run dev
```

The backend listens on `http://localhost:8000` by default. Verify the service and database connection with:

```text
GET http://localhost:8000/api/health
```

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. During development, Vite forwards `/api` requests to the backend on port `8000`.

### 3. Build and preview the frontend

```bash
cd frontend
npm run build
npm run preview
```

## Configuration

Backend configuration is loaded from `backend/.env`.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Runtime environment; use `production` for deployment behavior. |
| `PORT` | No | `8000` | Port used by the Express API. |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string. |
| `JWT_SECRET` | Yes | — | Long, random secret used to sign authentication tokens. |
| `JWT_EXPIRES_IN` | No | `7d` | JWT lifetime accepted by `jsonwebtoken`. |
| `COOKIE_NAME` | No | `aibm_token` | Name of the authentication cookie. |
| `CLIENT_ORIGIN` | No | `http://localhost:5173,http://localhost:5174` | Frontend origin setting retained for local and deployed environments. Review the CORS policy in `backend/src/server.js` when restricting origins for production. |
| `GEMINI_API_KEY` | No | empty | Google Gemini credential; AI routes return an error when it is not configured. |
| `GEMINI_MODEL` | No | `gemini-3.6-flash` | Gemini model used by the AI service. |

Do not commit `backend/.env` or expose database, JWT, or Gemini credentials in frontend code.

## Demo data

To create a complete local dataset for development and demonstrations:

```bash
cd backend
npm run seed
```

The seeder creates or updates the following demo account:

| Field | Value |
| --- | --- |
| Email | `alex@timetoprogram.com` |
| Password | `Test@1234` |
| Name | `Alex Chen` |

The seed operation creates clients, catalog items, invoices, payments, and expenses. It clears existing records belonging to this demo user before rebuilding them, so do not run it against data that must be preserved.

## API overview

The API is mounted under `/api`. All resource routes except health checks and authentication entry points require the JWT cookie issued during login or registration. Request bodies are validated with Zod, and resources are scoped to the authenticated user.

| Resource | Methods and responsibilities |
| --- | --- |
| `/api/health` | `GET` service and database health status |
| `/api/auth` | `POST` register, login, logout; `GET` current user; `PATCH` profile and password |
| `/api/clients` | `GET`, `POST`, `PATCH`, `DELETE` client records and billing summaries |
| `/api/invoices` | `GET`, `POST`, `PATCH`, `DELETE` invoices; `PATCH /:id/status` status transitions |
| `/api/items` | `GET`, `POST`, `PATCH`, `DELETE` reusable catalog items |
| `/api/payments` | `GET`, `POST`, `DELETE` payment ledger entries and invoice reconciliation |
| `/api/expenses` | `GET`, `POST`, `PATCH`, `DELETE` expenses; supports category and month filters |
| `/api/dashboard` | `GET` dashboard statistics, revenue series, and recent invoices |
| `/api/reports` | `GET` totals, monthly trends, aging, status breakdown, and top clients |
| `/api/settings` | `GET`, `PATCH` company and invoicing preferences |
| `/api/ai` | `POST` receipt parsing, business summaries, payment reminders, and note generation |

### Useful query parameters

- `GET /api/invoices?status=overdue&search=acme&sort=due_date&order=asc`
- `GET /api/invoices?status=draft`
- `GET /api/expenses?category=Software&month=2026-09`

### Example authenticated invoice request

After logging in and receiving the HttpOnly session cookie, create an invoice with:

```bash
curl -X POST http://localhost:8000/api/invoices \
  -H "Content-Type: application/json" \
  -H "Cookie: aibm_token=<session-token>" \
  -d '{
    "client_id": "<client-uuid>",
    "status": "draft",
    "currency": "USD",
    "tax_rate": 8.5,
    "discount": 0,
    "items": [
      { "description": "Consulting services", "quantity": 4, "rate": 150 }
    ],
    "terms": "Payment due within 30 days."
  }'
```

For receipt parsing, send one PDF or supported image in a multipart form field named `file`. Uploads are limited to 10 MB.

## Frontend integration status

The repository includes both real API adapters and an in-memory demo adapter under `frontend/src/mock/`. The current frontend configuration is transitional:

- Domain data adapters for clients, invoices, items, expenses, payments, reports, settings, dashboard, and AI call the backend at `/api`.
- `frontend/src/api/auth.js` currently uses the local mock authentication adapter; its real Axios implementation is retained in the same file for activation.

For a fully backend-backed session flow, switch the auth methods in `frontend/src/api/auth.js` to their documented real API implementations and keep `withCredentials: true` enabled in the Axios client. Remove the mock adapter only after all local-demo dependencies have been retired.

## Development workflow

### Available commands

Backend:

```bash
npm run dev       # Start with nodemon
npm start         # Start the API with Node.js
npm run migrate   # Create database tables if they do not exist
npm run seed      # Rebuild demo data for the seeded user
```

Frontend:

```bash
npm run dev       # Start Vite development server
npm run build     # Create a production build
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

### Branching and releases

The project follows a Git Flow-style process:

1. Develop each feature or fix in a focused topic branch.
2. Integrate completed work into `develop` using a non-fast-forward merge.
3. Promote release-ready changes to `main` and tag releases using semantic versioning.

See [the Git Flow diagram](./docs/git-flow-diagram.png) for the branch topology used by the project.

## Security considerations

- Authentication tokens are issued as HttpOnly cookies, reducing exposure to client-side scripts.
- Passwords are hashed with bcrypt before persistence.
- Protected routes scope database queries by the authenticated user ID.
- Zod validates request parameters and bodies before database operations.
- Login, password, AI, and other sensitive operations use rate limiting.
- Receipt uploads are held in memory, restricted to one file, limited to 10 MB, and filtered to PDF and common image MIME types.
- Keep `JWT_SECRET`, `DATABASE_URL`, and `GEMINI_API_KEY` in server-side environment variables only.

This project provides an application foundation and should undergo a deployment-specific security review before handling production financial data. Configure HTTPS, restrictive CORS origins, secure production cookies, logging, backups, and operational monitoring for a production deployment.

## Troubleshooting

### The backend exits with missing environment variables

Confirm that `backend/.env` exists and contains both `DATABASE_URL` and a non-empty `JWT_SECRET`. The backend validates these values during startup.

### The frontend cannot reach the API

Ensure the backend is running on port `8000`, or update the proxy target in `frontend/vite.config.js` if the API uses another port. Restart Vite after changing configuration.

### AI features fail

Set `GEMINI_API_KEY` in `backend/.env`, verify the selected `GEMINI_MODEL`, and restart the backend. The API key must not be placed in the frontend environment.

### Seeded data is not visible

The seed script writes to the configured `DATABASE_URL` and only creates data for its demo user. Verify that the backend and seed command use the same database, then use the demo credentials above.

## License

This project is released under the [MIT License](https://opensource.org/licenses/MIT).
