import type { Client, CompanySettings, Invoice } from "@/types/domain";

export const clientFixture: Client = {
  id: "client-test",
  name: "Northstar Studio",
  email: "billing@example.com",
  company: "Northstar Studio",
  phone: "",
  address: "",
  notes: "",
  created_at: "2026-01-01T00:00:00.000Z",
};

export const invoiceFixture: Invoice = {
  id: "invoice-test",
  client_id: clientFixture.id,
  invoice_number: "INV-0001",
  status: "sent",
  effective_status: "sent",
  issue_date: "2026-01-01",
  due_date: "2026-01-31",
  currency: "USD",
  tax_rate: 0,
  discount: 0,
  subtotal: 100,
  tax_amount: 0,
  total: 100,
  notes: "",
  terms: "",
  paid_at: null,
  created_at: "2026-01-01T00:00:00.000Z",
  items: [{ id: "invoice-item-test", invoice_id: "invoice-test", description: "Consulting", quantity: 1, rate: 100, amount: 100, position: 0 }],
};

export const settingsFixture: CompanySettings = {
  company_name: "Northstar Studio",
  logo_url: "",
  address: "",
  email: "billing@example.com",
  phone: "",
  currency: "USD",
  tax_rate: 0,
  invoice_prefix: "INV-",
  next_seq: 2,
  accent_color: "",
};
