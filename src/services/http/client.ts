import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { RefreshResponseSchema } from "@/contracts";
import {
  clearSessionStorageState,
  getAccessToken,
  setAccessToken,
} from "@/features/auth/token-manager";
import { env } from "@/lib/env";
import { normalizeApiError } from "./errors";

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retryAfterRefresh?: boolean;
  _retryCount?: number;
}

const MAX_GET_RETRIES = 2;

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    try {
      const response = await axios.post(
        `${env.apiBaseUrl}/auth/refresh`,
        {},
        {
          withCredentials: true,
          timeout: 8_000,
        }
      );
      const parsed = RefreshResponseSchema.parse(response.data);
      setAccessToken(parsed.accessToken);
      return parsed.accessToken;
    } catch {
      clearSessionStorageState();
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout")
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(normalizeApiError(error));
    }

    const status = error.response?.status ?? 0;

    // Single-flight silent refresh on 401 for non-auth endpoints
    if (
      status === 401 &&
      !originalRequest._retryAfterRefresh &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retryAfterRefresh = true;
      const newToken = await refreshAccessToken();

      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
    }

    // Retry idempotent GET requests on transient network/5xx errors
    const method = (originalRequest.method ?? "get").toLowerCase();
    const retryCount = originalRequest._retryCount ?? 0;
    const isTransient = status === 0 || (status >= 500 && status < 600);

    if (
      method === "get" &&
      isTransient &&
      error.code !== "ERR_CANCELED" &&
      retryCount < MAX_GET_RETRIES
    ) {
      originalRequest._retryCount = retryCount + 1;
      const backoffMs = process.env.NODE_ENV === "test" ? 10 : 250 * 2 ** retryCount;
      await delay(backoffMs);
      return apiClient(originalRequest);
    }

    return Promise.reject(normalizeApiError(error));
  }
);
