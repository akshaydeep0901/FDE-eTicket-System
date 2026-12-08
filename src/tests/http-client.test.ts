import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { ZodError, z } from "zod";
import { setAccessToken, setMockRefreshUserId } from "@/features/auth/token-manager";
import { env } from "@/lib/env";
import { server } from "@/mocks/server";
import { apiClient } from "@/services/http/client";
import { AppApiError, normalizeApiError } from "@/services/http/errors";

const API_BASE = env.apiBaseUrl.replace(/\/$/, "");

describe("HTTP client & error normalization", () => {
  it("normalizes Zod validation errors into AppApiError", () => {
    try {
      z.object({ id: z.string() }).parse({ id: 123 });
    } catch (err) {
      expect(err).toBeInstanceOf(ZodError);
      const normalized = normalizeApiError(err);
      expect(normalized).toBeInstanceOf(AppApiError);
      expect(normalized.code).toBe("CONTRACT_VALIDATION_ERROR");
      expect(normalized.status).toBe(500);
    }
  });

  it("refreshes token on 401 and retries the original request once", async () => {
    let attempts = 0;
    setAccessToken("expired_token");
    setMockRefreshUserId("usr_demo_01");

    server.use(
      http.get(`${API_BASE}/orders`, ({ request }) => {
        attempts += 1;
        if (request.headers.get("Authorization") === "Bearer expired_token") {
          return HttpResponse.json(
            { code: "TOKEN_EXPIRED", message: "Access token expired" },
            { status: 401 }
          );
        }
        return HttpResponse.json({
          items: [],
          meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
        });
      })
    );

    const response = await apiClient.get("/orders");
    expect(response.status).toBe(200);
    expect(attempts).toBe(2);
  });
});
