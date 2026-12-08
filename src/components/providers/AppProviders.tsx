"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { env } from "@/lib/env";

export const MocksReadyContext = createContext<boolean>(!env.useMocks);

export function useMocksReady(): boolean {
  return useContext(MocksReadyContext);
}

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);
  const [mocksReady, setMocksReady] = useState(!env.useMocks);

  useEffect(() => {
    if (!env.useMocks || typeof window === "undefined") {
      return;
    }

    let cancelled = false;
    import("@/mocks/browser")
      .then(({ worker }) =>
        worker.start({
          onUnhandledFrame: "bypass",
          quiet: true,
          serviceWorker: { url: "/mockServiceWorker.js" },
        })
      )
      .then(() => {
        if (!cancelled) setMocksReady(true);
      })
      .catch((err) => {
        console.error("Failed to start MSW worker:", err);
        if (!cancelled) setMocksReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <MocksReadyContext.Provider value={mocksReady}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider mocksReady={mocksReady}>{children}</AuthProvider>
        </ToastProvider>
        {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </MocksReadyContext.Provider>
  );
}
