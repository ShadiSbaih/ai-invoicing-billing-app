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
