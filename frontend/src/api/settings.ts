import { apiClient } from "./client";
import type { CompanySettings } from "@/types/domain";

export const settingsApi = {
  get: async (): Promise<CompanySettings> => (await apiClient.get<{ settings: CompanySettings }>("/settings")).data.settings,
  update: async (payload: Partial<CompanySettings>): Promise<CompanySettings> => (await apiClient.patch<{ settings: CompanySettings }>("/settings", payload)).data.settings,
};
