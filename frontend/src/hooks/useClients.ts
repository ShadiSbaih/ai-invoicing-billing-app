import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { clientsApi } from "@/api/clients";
import type { Client, ClientDetail, CreateClientInput } from "@/types/domain";

export const clientsKey = ["clients"] as const;
export const clientKey = (id: string | undefined) => ["client", id] as const;

export function useClients() {
  return useQuery<Client[]>({ queryKey: clientsKey, queryFn: clientsApi.list });
}
export function useClient(id: string | undefined) {
  return useQuery<ClientDetail>({ queryKey: clientKey(id), queryFn: () => clientsApi.get(id!), enabled: Boolean(id) });
}
function invalidate(queryClient: QueryClient, id?: string) {
  void queryClient.invalidateQueries({ queryKey: clientsKey });
  void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  if (id) void queryClient.invalidateQueries({ queryKey: clientKey(id) });
}
export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation<Client, Error, CreateClientInput>({ mutationFn: clientsApi.create, onSuccess: () => invalidate(queryClient) });
}
export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation<Client, Error, { id: string; payload: Partial<CreateClientInput> }>({
    mutationFn: ({ id, payload }) => clientsApi.update(id, payload),
    onSuccess: (client) => invalidate(queryClient, client.id),
  });
}
export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation<{ ok: true }, Error, string>({ mutationFn: clientsApi.remove, onSuccess: () => invalidate(queryClient) });
}
