import { apiClient } from "./client";
import type { ApiRequestBody } from "./openapi-types";
import type { AiReceiptResult } from "@/types/domain";

export type WriteNoteInput = ApiRequestBody<"AiController_writeNote">;

export const aiApi = {
  receiptParse: async (file: File): Promise<AiReceiptResult> => {
    const form = new FormData();
    form.append("file", file);
    return (await apiClient.post<{ result: AiReceiptResult }>("/ai/receipt-parse", form, { headers: { "Content-Type": "multipart/form-data" } })).data.result;
  },
  businessSummary: async (): Promise<{ summary: string; data: Record<string, unknown> }> => (await apiClient.post("/ai/business-summary")).data,
  paymentReminder: async (invoiceId: string, tone: "friendly" | "firm" | "final" = "friendly") =>
    (await apiClient.post<{ draft: { subject: string; body: string }; meta: { daysOverdue: number; to: string | null } }>("/ai/payment-reminder", { invoiceId, tone })).data,
  writeNote: async (payload: WriteNoteInput): Promise<string> => (await apiClient.post<{ text: string }>("/ai/write-note", payload)).data.text,
};
