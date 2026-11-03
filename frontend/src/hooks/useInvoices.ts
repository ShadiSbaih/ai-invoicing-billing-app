import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { invoicesApi } from "@/api/invoices";
import type { Invoice, InvoiceInput, InvoiceListParams, InvoiceStatus } from "@/types/domain";

export const invoicesKey = (params?: InvoiceListParams) => ["invoices", params ?? {}] as const;
export const invoiceKey = (id: string | undefined) => ["invoice", id] as const;

export function useInvoices(params?: InvoiceListParams) {
  return useQuery<Invoice[]>({ queryKey: invoicesKey(params), queryFn: () => invoicesApi.list(params), placeholderData: keepPreviousData });
}
export function useInvoice(id: string | undefined) {
  return useQuery<Invoice>({ queryKey: invoiceKey(id), queryFn: () => invoicesApi.get(id!), enabled: Boolean(id) });
}
function invalidateAll(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ["invoices"] });
  void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  void queryClient.invalidateQueries({ queryKey: ["clients"] });
}
export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation<Invoice, Error, InvoiceInput>({ mutationFn: invoicesApi.create, onSuccess: () => invalidateAll(queryClient) });
}
export function useUpdateInvoice() {
  const queryClient = useQueryClient();
  return useMutation<Invoice, Error, { id: string; payload: Partial<InvoiceInput> }>({
    mutationFn: ({ id, payload }) => invoicesApi.update(id, payload),
    onSuccess: (invoice) => { invalidateAll(queryClient); void queryClient.invalidateQueries({ queryKey: invoiceKey(invoice.id) }); },
  });
}
export function useSetInvoiceStatus() {
  const queryClient = useQueryClient();
  return useMutation<Invoice, Error, { id: string; status: Exclude<InvoiceStatus, "overdue"> }>({
    mutationFn: ({ id, status }) => invoicesApi.setStatus(id, status),
    onSuccess: (invoice) => { invalidateAll(queryClient); void queryClient.invalidateQueries({ queryKey: invoiceKey(invoice.id) }); },
  });
}
export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  return useMutation<{ ok: true }, Error, string>({ mutationFn: invoicesApi.remove, onSuccess: () => invalidateAll(queryClient) });
}
