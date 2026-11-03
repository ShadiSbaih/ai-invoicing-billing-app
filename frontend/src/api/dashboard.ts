import { apiClient } from "./client";
import type { DashboardData } from "@/types/domain";

export const dashboardApi = {
  get: async (): Promise<DashboardData> => (await apiClient.get<DashboardData>("/dashboard")).data,
};
