import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { itemsApi, expensesApi, paymentsApi, reportsApi } from "@/api/features";
import type { CreateCatalogItemInput, ExpenseInput, PaymentInput } from "@/types/domain";

export const itemsKey = ["items"] as const;
export function useItems() {
  return useQuery({ queryKey: itemsKey, queryFn: itemsApi.list });
}
export function useItemMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => { void queryClient.invalidateQueries({ queryKey: itemsKey }); };
  return {
    create: useMutation({ mutationFn: (payload: CreateCatalogItemInput) => itemsApi.create(payload), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateCatalogItemInput> }) => itemsApi.update(id, payload), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => itemsApi.remove(id), onSuccess: invalidate }),
  };
}

export const expensesKey = (params?: { category?: string; month?: string }) => ["expenses", params ?? {}] as const;
export function useExpenses(params?: { category?: string; month?: string }) {
  return useQuery({ queryKey: expensesKey(params), queryFn: () => expensesApi.list(params) });
}
export function useExpenseMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["expenses"] });
    void queryClient.invalidateQueries({ queryKey: ["reports"] });
  };
  return {
    create: useMutation({ mutationFn: (payload: ExpenseInput) => expensesApi.create(payload), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, payload }: { id: string; payload: Partial<ExpenseInput> }) => expensesApi.update(id, payload), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => expensesApi.remove(id), onSuccess: invalidate }),
  };
}

export const paymentsKey = ["payments"] as const;
export function usePayments() {
  return useQuery({ queryKey: paymentsKey, queryFn: paymentsApi.list });
}
export function usePaymentMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: paymentsKey });
    void queryClient.invalidateQueries({ queryKey: ["invoices"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    void queryClient.invalidateQueries({ queryKey: ["reports"] });
  };
  return {
    create: useMutation({ mutationFn: (payload: PaymentInput) => paymentsApi.create(payload), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => paymentsApi.remove(id), onSuccess: invalidate }),
  };
}

export const reportsKey = ["reports"] as const;
export function useReports() {
  return useQuery({ queryKey: reportsKey, queryFn: reportsApi.get });
}
