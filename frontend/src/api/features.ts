import { apiClient } from "./client";
import type {
  CatalogItem,
  CreateCatalogItemInput,
  Expense,
  ExpenseInput,
  ExpenseListData,
  Payment,
  PaymentInput,
  PaymentListData,
  ReportsData,
} from "@/types/domain";

export const itemsApi = {
  list: async (): Promise<CatalogItem[]> => (await apiClient.get<{ items: CatalogItem[] }>("/items")).data.items,
  create: async (payload: CreateCatalogItemInput): Promise<CatalogItem> => (await apiClient.post<{ item: CatalogItem }>("/items", payload)).data.item,
  update: async (id: string, payload: Partial<CreateCatalogItemInput>): Promise<CatalogItem> => (await apiClient.patch<{ item: CatalogItem }>("/items/" + id, payload)).data.item,
  remove: async (id: string): Promise<{ ok: true }> => (await apiClient.delete<{ ok: true }>("/items/" + id)).data,
};

export const expensesApi = {
  list: async (params: { category?: string; month?: string } = {}): Promise<ExpenseListData> => (await apiClient.get<ExpenseListData>("/expenses", { params })).data,
  create: async (payload: ExpenseInput): Promise<Expense> => (await apiClient.post<{ expense: Expense }>("/expenses", payload)).data.expense,
  update: async (id: string, payload: Partial<ExpenseInput>): Promise<Expense> => (await apiClient.patch<{ expense: Expense }>("/expenses/" + id, payload)).data.expense,
  remove: async (id: string): Promise<{ ok: true }> => (await apiClient.delete<{ ok: true }>("/expenses/" + id)).data,
};

export const paymentsApi = {
  list: async (): Promise<PaymentListData> => (await apiClient.get<PaymentListData>("/payments")).data,
  create: async (payload: PaymentInput): Promise<Payment> => (await apiClient.post<{ payment: Payment }>("/payments", payload)).data.payment,
  remove: async (id: string): Promise<{ ok: true }> => (await apiClient.delete<{ ok: true }>("/payments/" + id)).data,
};

export const reportsApi = {
  get: async (): Promise<ReportsData> => (await apiClient.get<ReportsData>("/reports")).data,
};
