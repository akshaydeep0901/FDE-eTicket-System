"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { LoginRequestDto, RegisterRequestDto, UserDto } from "@/contracts";
import {
  clearSessionStorageState,
  getAccessToken,
  getMockRefreshUserId,
  hasSessionHint,
} from "@/features/auth/token-manager";
import { env } from "@/lib/env";
import { authService } from "@/services/api/auth.service";

interface AuthContextValue {
  user: UserDto | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginRequestDto) => Promise<UserDto>;
  register: (payload: RegisterRequestDto) => Promise<UserDto>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  mocksReady,
}: {
  children: ReactNode;
  mocksReady: boolean;
}) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!mocksReady) return;

    let active = true;
    const bootstrap = async () => {
      const shouldTryRestore =
        Boolean(getAccessToken()) || hasSessionHint() || Boolean(getMockRefreshUserId());

      if (!shouldTryRestore && env.useMocks) {
        if (active) setIsBootstrapping(false);
        return;
      }

      try {
        if (getAccessToken()) {
          const me = await authService.getMe();
          if (active) setUser(me);
        } else if (shouldTryRestore) {
          const refreshed = await authService.refresh();
          if (active) setUser(refreshed.user);
        }
      } catch {
        clearSessionStorageState();
        if (active) setUser(null);
      } finally {
        if (active) setIsBootstrapping(false);
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [mocksReady]);

  const login = useCallback(async (payload: LoginRequestDto) => {
    const res = await authService.login(payload);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload: RegisterRequestDto) => {
    const res = await authService.register(payload);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    queryClient.removeQueries({ queryKey: ["orders"] });
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      register,
      logout,
    }),
    [user, isBootstrapping, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return ctx;
}
