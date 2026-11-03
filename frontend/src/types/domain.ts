import type { ApiRequestBody, ApiResponseBody } from "@/api/openapi-types";

type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type User = RequireFields<
  ApiResponseBody<"AuthController_me", 200>["user"],
  "id" | "name" | "email" | "created_at" | "updated_at"
>;

type ClientRow = ApiResponseBody<"ClientsController_list", 200>["clients"][number];
type ClientRequiredFields = "id" | "name" | "email" | "company" | "phone" | "address" | "notes" | "created_at";
export type Client = RequireFields<Pick<ClientRow, ClientRequiredFields>, ClientRequiredFields>
  & Partial<Omit<ClientRow, ClientRequiredFields>>;
export type ClientDetail = ApiResponseBody<"ClientsController_get", 200>;

type InvoiceResponse = ApiResponseBody<"InvoicesController_get", 200>["invoice"];
export type Invoice = RequireFields<
  Pick<InvoiceResponse, "id" | "client_id" | "invoice_number" | "status" | "effective_status" | "issue_date" | "due_date" | "currency" | "tax_rate" | "discount" | "subtotal" | "tax_amount" | "total" | "notes" | "terms" | "paid_at" | "created_at">,
  | "id"
  | "client_id"
  | "invoice_number"
  | "status"
  | "effective_status"
  | "issue_date"
  | "due_date"
  | "currency"
  | "tax_rate"
  | "discount"
  | "subtotal"
  | "tax_amount"
  | "total"
  | "notes"
  | "terms"
  | "paid_at"
  | "created_at"
> & Partial<Omit<InvoiceResponse, "id" | "client_id" | "invoice_number" | "status" | "effective_status" | "issue_date" | "due_date" | "currency" | "tax_rate" | "discount" | "subtotal" | "tax_amount" | "total" | "notes" | "terms" | "paid_at" | "created_at">>;
export type InvoiceStatus = Invoice["effective_status"];
export type InvoiceItem = NonNullable<ApiRequestBody<"InvoicesController_create">["items"]>[number];

type ItemRow = ApiResponseBody<"ItemsController_list", 200>["items"][number];
export type CatalogItem = RequireFields<ItemRow, "id" | "name" | "description" | "rate" | "unit">;

type ExpenseRow = ApiResponseBody<"ExpensesController_list", 200>["expenses"][number];
export type Expense = RequireFields<ExpenseRow, "id" | "vendor" | "category" | "expense_date" | "amount" | "currency" | "notes" | "created_at">;

type PaymentRow = ApiResponseBody<"PaymentsController_list", 200>["payments"][number];
export type Payment = RequireFields<PaymentRow, "id" | "invoice_id" | "amount" | "method" | "paid_on" | "notes" | "created_at">;

type SettingsResponse = ApiResponseBody<"SettingsController_get", 200>["settings"];
export type CompanySettings = RequireFields<
  Pick<SettingsResponse, "company_name" | "logo_url" | "address" | "email" | "phone" | "currency" | "tax_rate" | "invoice_prefix" | "next_seq" | "accent_color">,
  "company_name" | "logo_url" | "address" | "email" | "phone" | "currency" | "tax_rate" | "invoice_prefix" | "next_seq" | "accent_color"
> & Partial<Omit<SettingsResponse, "company_name" | "logo_url" | "address" | "email" | "phone" | "currency" | "tax_rate" | "invoice_prefix" | "next_seq" | "accent_color">>;

export interface InvoiceListParams {
  status?: InvoiceStatus | "all";
  client_id?: string;
  search?: string;
  sort?: "issue_date" | "total" | "due_date" | "created_at";
  order?: "asc" | "desc";
}

export type CreateClientInput = ApiRequestBody<"ClientsController_create">;
export type CreateCatalogItemInput = ApiRequestBody<"ItemsController_create">;
export type InvoiceInput = ApiRequestBody<"InvoicesController_create">;
export type ExpenseInput = ApiRequestBody<"ExpensesController_create">;
export type PaymentInput = ApiRequestBody<"PaymentsController_create">;

type DashboardResponse = ApiResponseBody<"DashboardController_get", 200>;
export type DashboardData = Omit<DashboardResponse, "stats"> & {
  stats: RequireFields<DashboardResponse["stats"], "totalRevenue" | "outstanding" | "paidThisMonth" | "overdueCount" | "overdueTotal" | "invoiceCount" | "clientCount">;
};
export type ReportsData = ApiResponseBody<"ReportsController_get", 200>;
export type ExpenseListData = ApiResponseBody<"ExpensesController_list", 200>;
export type PaymentListData = ApiResponseBody<"PaymentsController_list", 200>;
export type AiReceiptResult = ApiResponseBody<"AiController_receiptParse", 200>["result"];
export type AuthResponse = ApiResponseBody<"AuthController_me", 200>;
