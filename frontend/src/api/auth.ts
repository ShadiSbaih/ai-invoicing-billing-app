import { apiClient } from "./client";
import type { ApiRequestBody } from "./openapi-types";
import type { AuthResponse, User } from "@/types/domain";

export type RegisterInput = ApiRequestBody<"AuthController_register">;
export type LoginInput = ApiRequestBody<"AuthController_login">;
export type ProfileInput = ApiRequestBody<"AuthController_updateProfile">;
export type ChangePasswordInput = ApiRequestBody<"AuthController_changePassword">;

export const authApi = {
  register: async (payload: RegisterInput): Promise<AuthResponse> => (await apiClient.post<AuthResponse>("/auth/register", payload)).data,
  login: async (payload: LoginInput): Promise<AuthResponse> => (await apiClient.post<AuthResponse>("/auth/login", payload)).data,
  logout: async (): Promise<{ ok: true }> => (await apiClient.post<{ ok: true }>("/auth/logout")).data,
  me: async (): Promise<AuthResponse> => (await apiClient.get<AuthResponse>("/auth/me")).data,
  updateProfile: async (payload: ProfileInput): Promise<AuthResponse> => (await apiClient.patch<AuthResponse>("/auth/profile", payload)).data,
  changePassword: async (payload: ChangePasswordInput): Promise<{ ok: true }> => (await apiClient.patch<{ ok: true }>("/auth/password", payload)).data,
};

export type { User };
