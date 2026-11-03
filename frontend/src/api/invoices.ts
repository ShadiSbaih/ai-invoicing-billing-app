import { apiClient } from "./client";
import type { Invoice, InvoiceInput, InvoiceListParams } from "@/types/domain";

export const invoicesApi = {
  list: async (params: InvoiceListParams = {}): Promise<Invoice[]> => (await apiClient.get<{ invoices: Invoice[] }>("/invoices", { params })).data.invoices,
  get: async (id: string): Promise<Invoice> => (await apiClient.get<{ invoice: Invoice }>("/invoices/" + id)).data.invoice,
  create: async (payload: InvoiceInput): Promise<Invoice> => (await apiClient.post<{ invoice: Invoice }>("/invoices", payload)).data.invoice,
  update: async (id: string, payload: Partial<InvoiceInput>): Promise<Invoice> => (await apiClient.patch<{ invoice: Invoice }>("/invoices/" + id, payload)).data.invoice,
  setStatus: async (id: string, status: "draft" | "sent" | "paid"): Promise<Invoice> => (await apiClient.patch<{ invoice: Invoice }>("/invoices/" + id + "/status", { status })).data.invoice,
  remove: async (id: string): Promise<{ ok: true }> => (await apiClient.delete<{ ok: true }>("/invoices/" + id)).data,
};
