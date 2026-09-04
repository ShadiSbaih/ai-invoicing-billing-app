# AI-Powered Invoice & Billing Manager

A modern, full-stack, enterprise-ready invoicing and billing management web application designed for freelancers, agencies, and small-to-medium businesses. Powered by **PostgreSQL (Neon)**, **Express 5**, **React 19**, **Vite**, and **Google Gemini AI**.

---

## Key Features

- **⚡ Instant Invoicing**: Create, edit, and send professional invoices with customizable templates, tax calculations, discounts, and automated line items.
- **🤖 Gemini AI Integration**:
  - **OCR Invoice Extraction**: Upload scanned receipts or PDF bills to auto-populate invoice line items.
  - **Smart Payment Reminders**: Generate context-aware, polite-yet-firm email reminders for overdue invoices.
  - **Cashflow Advisory & Analytics**: Receive real-time financial suggestions, cashflow forecasts, and anomaly warnings.
  - **AI Command Palette**: Quick navigation and instant invoice creation using natural language prompts (`Ctrl + K`).
- **👥 Client Management**: Comprehensive CRM directory with payment histories, outstanding balances, and communication logs.
- **💳 Payments & Expense Tracking**: Record partial and full payments, upload receipts, categorize operating expenses, and monitor burn rate.
- **📊 Real-Time Analytics & Reporting**: Monthly revenue trends, accounts receivable aging reports, tax liability estimates, and CSV/PDF export.
- **🎨 Modern Dark/Light UI**: Glassmorphic dashboard built with tailored HSL tokens, micro-animations, responsive layout, and zero generic styling.
- **🔐 Secure Architecture**: HttpOnly JWT cookies, bcrypt password hashing, input validation via Zod, and rate limiting.

---

## Technology Stack

### Backend

- **Runtime**: Node.js (>= 20)
- **Framework**: Express 5
- **Database**: PostgreSQL (Neon Serverless Postgres)
- **AI SDK**: `@google/genai` (Google Gemini 1.5/2.0/Flash)
- **Authentication**: JWT (`jsonwebtoken`) & `cookie-parser`
- **Validation & Security**: `zod`, `bcrypt`, `cors`, `express-rate-limit`, `multer`

### Frontend

- **Framework**: React 19 with Vite
- **Styling**: Vanilla CSS Design System with CSS variables and responsive utilities
- **State Management**: React Context API (`AuthContext`, `UIContext`, `ThemeContext`)
- **Icons**: Lucide React / Custom SVG symbols

---

## Project Structure

```
ai-invoicing-billing-app/
├── backend/
│   ├── scripts/
│   │   ├── migrate.js        # Database DDL migration runner
│   │   └── seed.js           # Comprehensive sample data seeder
│   ├── src/
│   │   ├── config/           # Database, schema, and environment config
│   │   ├── middleware/       # Auth, error handling, validation, rate-limiting
│   │   ├── models/           # Relational data access models
│   │   ├── routes/           # REST endpoints (auth, clients, invoices, ai, etc.)
│   │   ├── services/         # Gemini AI service integration
│   │   ├── utils/            # JWT, API error classes, invoice math
│   │   └── server.js         # Application bootstrap
│   └── package.json
├── frontend/
│   ├── public/               # Static assets & icons
│   ├── src/
│   │   ├── api/              # HTTP client and modular API services
│   │   ├── components/       # Atomic UI, layout, auth, invoice, and dashboard
│   │   ├── context/          # Global application state providers
│   │   ├── hooks/            # Custom reusable business logic hooks
│   │   ├── pages/            # Application views (Dashboard, Invoices, Clients...)
│   │   ├── App.jsx           # App entry point
│   │   └── index.css         # Design system tokens and global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore                # Production root gitignore
└── README.md
```

---

## Git Flow Branching & Release Architecture

This project strictly adheres to the **Git Flow** branching and release standard. All features are developed in isolated topic branches, integrated into `develop` via `--no-ff` merge commits, and released to `main` with semantic version tags.

### Branch Topology Diagram

![Git Flow Branching & Release Diagram](./docs/git-flow-diagram.png)

<details>
<summary>Click to view interactive Mermaid Git Graph</summary>

```mermaid
gitGraph
   commit id: "Initial commit (Repo scaffolding)"
   branch develop
   checkout develop
   commit id: "chore: configure build tooling & root environment"
   
   branch chore/database-setup
   checkout chore/database-setup
   commit id: "feat(db): establish PostgreSQL connection pool & health checks"
   commit id: "feat(db): create relational schema DDL migrations"
   commit id: "feat(db): implement comprehensive database seed script"
   checkout develop
   merge chore/database-setup id: "Merge branch 'chore/database-setup' into develop"
   
   branch feat/backend-core
   checkout feat/backend-core
   commit id: "feat(core): implement centralized API error handling & async wrapper"
   commit id: "feat(core): add request rate limiting & security headers"
   commit id: "feat(core): configure multer middleware for receipt uploads"
   checkout develop
   merge feat/backend-core id: "Merge branch 'feat/backend-core' into develop"

   branch feat/auth-service
   checkout feat/auth-service
   commit id: "feat(auth): implement JWT token generation and cookie handling"
   commit id: "feat(auth): add user model with bcrypt password hashing"
   commit id: "feat(auth): implement registration, login, and session verification"
   checkout develop
   merge feat/auth-service id: "Merge branch 'feat/auth-service' into develop"

   branch feat/invoicing-engine
   checkout feat/invoicing-engine
   commit id: "feat(invoice): implement invoice calculation utilities and numbering"
   commit id: "feat(invoice): create invoice and line-item CRUD endpoints"
   commit id: "feat(client): implement client management routes and database queries"
   checkout develop
   merge feat/invoicing-engine id: "Merge branch 'feat/invoicing-engine' into develop"

   branch feat/gemini-ai
   checkout feat/gemini-ai
   commit id: "feat(ai): integrate Google Gemini SDK client"
   commit id: "feat(ai): add prompt pipelines for invoice extraction & reminder drafting"
   commit id: "feat(ai): implement financial insights and anomaly detection"
   checkout develop
   merge feat/gemini-ai id: "Merge branch 'feat/gemini-ai' into develop"

   branch feat/frontend-foundation
   checkout feat/frontend-foundation
   commit id: "feat(ui): initialize Vite React client & Tailwind design tokens"
   commit id: "feat(ui): create core primitives (Button, Input, Card, Badge, Modal)"
   commit id: "feat(ui): implement AppShell, navigation sidebar, and topbar"
   checkout develop
   merge feat/frontend-foundation id: "Merge branch 'feat/frontend-foundation' into develop"

   branch feat/frontend-features
   checkout feat/frontend-features
   commit id: "feat(frontend): implement auth context and login/register screens"
   commit id: "feat(frontend): build interactive invoice creator and PDF preview"
   commit id: "feat(frontend): create client management dashboard and modals"
   commit id: "feat(frontend): add expenses, payments, and reporting views"
   commit id: "feat(frontend): implement AI copilot widgets and command palette"
   checkout develop
   merge feat/frontend-features id: "Merge branch 'feat/frontend-features' into develop"

   checkout main
   merge develop id: "Merge branch 'develop' into main (Release v0.1.0)"
   commit id: "tag: v0.1.0"
```

</details>

---

## Quick Start Guide

### Prerequisites

- Node.js >= 20.x
- PostgreSQL database instance (or free Neon.tech serverless database)
- Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/apikey))

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in DATABASE_URL and GEMINI_API_KEY in .env
npm run migrate
npm run seed
npm run dev
```

### 2. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173` and communicate with the backend at `http://localhost:8000`.

---

## License

This project is licensed under the MIT License.
