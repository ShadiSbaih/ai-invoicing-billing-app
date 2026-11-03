import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/api/settings";
import type { CompanySettings } from "@/types/domain";

export const settingsKey = ["settings"] as const;
export function useSettings() {
  return useQuery({ queryKey: settingsKey, queryFn: settingsApi.get });
}
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CompanySettings>) => settingsApi.update(payload),
    onSuccess: (settings) => queryClient.setQueryData(settingsKey, settings),
  });
}
