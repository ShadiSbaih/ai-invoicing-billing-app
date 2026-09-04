# AI Invoicing & Billing Manager - Backend API

The RESTful backend service for the AI Invoicing & Billing Manager, built with **Express 5**, **PostgreSQL (Neon)**, and **Google Gemini AI**.

---

## API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create new user account & establish session cookie
- `POST /api/auth/login` - Authenticate user credentials & issue JWT
- `POST /api/auth/logout` - Clear session authentication cookie
- `GET /api/auth/me` - Retrieve current authenticated user profile

### Clients (`/api/clients`)
- `GET /api/clients` - List clients with search, sorting, and balance calculations
- `POST /api/clients` - Create new client record
- `GET /api/clients/:id` - Retrieve single client details with associated invoices
- `PUT /api/clients/:id` - Update client information
- `DELETE /api/clients/:id` - Soft-delete client

### Invoices (`/api/invoices`)
- `GET /api/invoices` - List invoices with status filtering (`paid`, `pending`, `overdue`, `draft`)
- `POST /api/invoices` - Create invoice with dynamic line items and auto-calculated totals
- `GET /api/invoices/:id` - Retrieve single invoice and line items
- `PUT /api/invoices/:id` - Update draft or pending invoice
- `DELETE /api/invoices/:id` - Remove invoice record
- `POST /api/invoices/:id/send` - Mark invoice as sent and generate shareable link

### AI Features (`/api/ai`)
- `POST /api/ai/extract-receipt` - Extract merchant, date, amounts, and line items from uploaded receipt
- `POST /api/ai/generate-reminder` - Generate polite, firm, or urgent email reminders for overdue invoices
- `POST /api/ai/insights` - Generate cashflow advisory, anomaly alerts, and revenue forecasts

### Payments & Expenses (`/api/payments`, `/api/expenses`)
- `POST /api/payments` - Record invoice payments (partial or full)
- `GET /api/payments` - List transaction history
- `GET /api/expenses` - Retrieve categorized expenses and burn rate
- `POST /api/expenses` - Log expense with receipt attachment

### Reports & Dashboard (`/api/dashboard`, `/api/reports`)
- `GET /api/dashboard` - Executive metrics (revenue, overdue count, receivables)
- `GET /api/reports` - Comprehensive financial report data for analytics

---

## Database Migration & Seeding

```bash
# Run schema migrations
npm run migrate

# Populate realistic demo data
npm run seed
```
