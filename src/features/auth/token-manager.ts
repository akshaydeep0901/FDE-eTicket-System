import { SESSION_INDICATOR_COOKIE } from "@/lib/constants";
import { env } from "@/lib/env";

const MOCK_REFRESH_STORAGE_KEY = "ticketmint_mock_refresh_user";

// Access token lives strictly in module memory (not localStorage) to minimize XSS exposure.
// In production, the Node.js backend manages an httpOnly; Secure; SameSite=Lax refresh cookie.
let accessTokenMemory: string | null = null;

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export function setAccessToken(token: string | null): void {
  accessTokenMemory = token;
  if (typeof document !== "undefined") {
    if (token) {
      document.cookie = `${SESSION_INDICATOR_COOKIE}=1; Path=/; SameSite=Lax`;
    } else {
      document.cookie = `${SESSION_INDICATOR_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  }
}

export function hasSessionHint(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${SESSION_INDICATOR_COOKIE}=1`));
}

export function setMockRefreshUserId(userId: string | null): void {
  if (!env.useMocks || typeof window === "undefined") return;
  if (userId) {
    window.sessionStorage.setItem(MOCK_REFRESH_STORAGE_KEY, userId);
  } else {
    window.sessionStorage.removeItem(MOCK_REFRESH_STORAGE_KEY);
  }
}

export function getMockRefreshUserId(): string | null {
  if (!env.useMocks || typeof window === "undefined") return null;
  return window.sessionStorage.getItem(MOCK_REFRESH_STORAGE_KEY);
}

export function clearSessionStorageState(): void {
  setAccessToken(null);
  setMockRefreshUserId(null);
}
