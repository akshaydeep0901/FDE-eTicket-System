import {
  AuthResponseSchema,
  type AuthResponseDto,
  type LoginRequestDto,
  RefreshResponseSchema,
  type RefreshResponseDto,
  type RegisterRequestDto,
  UserSchema,
  type UserDto,
} from "@/contracts";
import {
  clearSessionStorageState,
  setAccessToken,
  setMockRefreshUserId,
} from "@/features/auth/token-manager";
import { apiClient } from "@/services/http/client";

export const authService = {
  async login(payload: LoginRequestDto): Promise<AuthResponseDto> {
    const response = await apiClient.post("/auth/login", payload);
    const data = AuthResponseSchema.parse(response.data);
    setAccessToken(data.accessToken);
    setMockRefreshUserId(data.user.id);
    return data;
  },

  async register(payload: RegisterRequestDto): Promise<AuthResponseDto> {
    const response = await apiClient.post("/auth/register", payload);
    const data = AuthResponseSchema.parse(response.data);
    setAccessToken(data.accessToken);
    setMockRefreshUserId(data.user.id);
    return data;
  },

  async refresh(): Promise<RefreshResponseDto> {
    const response = await apiClient.post("/auth/refresh", {});
    const data = RefreshResponseSchema.parse(response.data);
    setAccessToken(data.accessToken);
    setMockRefreshUserId(data.user.id);
    return data;
  },

  async getMe(): Promise<UserDto> {
    const response = await apiClient.get("/auth/me");
    return UserSchema.parse(response.data);
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout", {});
    } finally {
      clearSessionStorageState();
    }
  },
};
