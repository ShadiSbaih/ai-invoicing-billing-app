import { ApiCreatedResponse, ApiOkResponse } from "@nestjs/swagger";
import type { SchemaObject } from "@nestjs/swagger";

const text: SchemaObject = { type: "string" };
const date: SchemaObject = { type: "string", format: "date" };
const dateTime: SchemaObject = { type: "string", format: "date-time" };
const number: SchemaObject = { type: "number" };
const integer: SchemaObject = { type: "integer" };
const nullableDate: SchemaObject = { type: "string", format: "date", nullable: true };
const nullableText: SchemaObject = { type: "string", nullable: true };
const array = (items: SchemaObject): SchemaObject => ({ type: "array", items });
const object = (properties: Record<string, SchemaObject>, required: string[] = Object.keys(properties)): SchemaObject => ({
  type: "object",
  properties,
  ...(required.length ? { required } : {}),
});

const user = object({ id: text, email: text, name: text, created_at: dateTime, updated_at: dateTime }, ["id", "email", "name", "created_at", "updated_at"]);
const client = object({
  id: text, user_id: text, name: text, email: text, company: text, phone: text, address: text, notes: text,
  created_at: dateTime, updated_at: dateTime,
});
const clientSummary = object({ ...client.properties, invoice_count: integer, total_billed: number, outstanding: number });
const invoiceItem = object({ id: text, invoice_id: text, description: text, quantity: number, rate: number, amount: number, position: integer });
const invoice = object({
  id: text, user_id: text, client_id: nullableText, invoice_number: text,
  status: { type: "string", enum: ["draft", "sent", "paid"] },
  effective_status: { type: "string", enum: ["draft", "sent", "paid", "overdue"] },
  issue_date: date, due_date: nullableDate, currency: text, tax_rate: number, discount: number,
  subtotal: number, tax_amount: number, total: number, notes: text, terms: text, paid_at: nullableText,
  created_at: dateTime, updated_at: dateTime, client_name: nullableText, client_company: text,
  client_email: text, client_address: text, items: array(invoiceItem),
}, ["id", "user_id", "client_id", "invoice_number", "status", "effective_status", "issue_date", "due_date", "currency", "tax_rate", "discount", "subtotal", "tax_amount", "total", "notes", "terms", "paid_at", "created_at", "updated_at"]);
const item = object({ id: text, user_id: text, name: text, description: text, rate: number, unit: text, created_at: dateTime, updated_at: dateTime });
const expense = object({ id: text, user_id: text, vendor: text, category: text, expense_date: date, amount: number, currency: text, notes: text, created_at: dateTime, updated_at: dateTime });
const payment = object({ id: text, user_id: text, invoice_id: text, amount: number, method: text, paid_on: date, notes: text, created_at: dateTime, invoice_number: text, invoice_total: number, client_name: nullableText });
const settings = object({
  user_id: text, company_name: text, logo_url: text, address: text, email: text, phone: text, currency: text,
  tax_rate: number, invoice_prefix: text, next_seq: integer, accent_color: text, created_at: dateTime, updated_at: dateTime,
});

const wrap = (key: string, value: SchemaObject): SchemaObject => object({ [key]: value }, [key]);

export const responseSchemas = {
  ok: object({ ok: { type: "boolean", enum: [true] } }, ["ok"]),
  user: wrap("user", user),
  clients: wrap("clients", array(clientSummary)),
  client: wrap("client", client),
  clientDetail: object({
    client, invoices: array(invoice),
    stats: object({ totalBilled: number, outstanding: number, count: integer }, ["totalBilled", "outstanding", "count"]),
  }, ["client", "invoices", "stats"]),
  invoices: wrap("invoices", array(invoice)),
  invoice: wrap("invoice", invoice),
  items: wrap("items", array(item)),
  item: wrap("item", item),
  expenses: object({
    expenses: array(expense), totals: object({ total: number, thisMonth: number }), categories: array(text),
  }, ["expenses", "totals", "categories"]),
  expense: wrap("expense", expense),
  payments: object({
    payments: array(payment), totals: object({ total: number, thisMonth: number }),
  }, ["payments", "totals"]),
  payment: wrap("payment", payment),
  paymentCreated: wrap("payment", object({
    id: text, user_id: text, invoice_id: text, amount: number, method: text, paid_on: date, notes: text, created_at: dateTime,
  })),
  settings: wrap("settings", settings),
  dashboard: object({
    stats: object({ totalRevenue: number, outstanding: number, paidThisMonth: number, overdueCount: integer, overdueTotal: number, invoiceCount: integer, clientCount: integer }),
    revenueSeries: array(object({ label: text, ym: text, revenue: number, count: integer })),
    recentInvoices: array(invoice),
  }, ["stats", "revenueSeries", "recentInvoices"]),
  reports: object({
    totals: object({ revenue: number, expenses: number, netProfit: number, outstanding: number, invoiceCount: integer }),
    monthly: array(object({ label: text, ym: text, revenue: number, expenses: number })),
    aging: array(object({ bucket: text, value: number })),
    topClients: array(object({ id: text, name: text, billed: number, paid: number })),
    statusBreakdown: array(object({ name: text, value: number, key: { type: "string", enum: ["draft", "sent", "overdue", "paid"] } })),
  }, ["totals", "monthly", "aging", "topClients", "statusBreakdown"]),
  receiptParse: object({ result: object({ vendor: text, date: text, currency: text, subtotal: number, tax: number, total: number, category: text, notes: text, lineItems: array(object({ description: text, quantity: number, rate: number })) }) }, ["result"]),
  businessSummary: object({ summary: text, data: object({ revenueThisMonth: number, revenueLastMonth: number, outstanding: number, overdueCount: integer, overdueTotal: number, topOverdue: array(object({ client: nullableText, invoice: text, amount: number, daysOverdue: integer })) }) }, ["summary", "data"]),
  paymentReminder: object({ draft: object({ subject: text, body: text }), meta: object({ daysOverdue: integer, to: nullableText }) }, ["draft", "meta"]),
  writeNote: object({ text }, ["text"]),
  health: object({ status: text, uptime: number, db: text, timestamp: dateTime }, ["status", "uptime", "db", "timestamp"]),
};

export const ApiOkJson = (schema: SchemaObject) => ApiOkResponse({ schema });
export const ApiCreatedJson = (schema: SchemaObject) => ApiCreatedResponse({ schema });
