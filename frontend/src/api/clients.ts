import { apiClient } from "./client";
import type { Client, ClientDetail, CreateClientInput } from "@/types/domain";

export const clientsApi = {
  list: async (): Promise<Client[]> => (await apiClient.get<{ clients: Client[] }>("/clients")).data.clients,
  get: async (id: string): Promise<ClientDetail> => (await apiClient.get<ClientDetail>("/clients/" + id)).data,
  create: async (payload: CreateClientInput): Promise<Client> => (await apiClient.post<{ client: Client }>("/clients", payload)).data.client,
  update: async (id: string, payload: Partial<CreateClientInput>): Promise<Client> => (await apiClient.patch<{ client: Client }>("/clients/" + id, payload)).data.client,
  remove: async (id: string): Promise<{ ok: true }> => (await apiClient.delete<{ ok: true }>("/clients/" + id)).data,
};
