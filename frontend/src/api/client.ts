import axios from "axios";

export class ApiClientError extends Error {
  readonly status?: number;
  readonly details?: unknown;
  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<{ error?: { message?: string; details?: unknown } }>(error)) {
      const message = error.response?.data?.error?.message ?? error.message ?? "Request failed";
      return Promise.reject(new ApiClientError(message, error.response?.status, error.response?.data?.error?.details));
    }
    return Promise.reject(error);
  },
);
