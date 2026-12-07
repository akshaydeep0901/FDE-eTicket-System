"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMocksReady } from "@/components/providers/AppProviders";
import type { OrderListQueryDto } from "@/contracts";
import { useAuth } from "@/features/auth/AuthProvider";
import { ordersService } from "@/services/api/orders.service";

export function useOrdersQuery(query: OrderListQueryDto) {
  const mocksReady = useMocksReady();
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["orders", query],
    queryFn: ({ signal }) => ordersService.listOrders(query, signal),
    enabled: mocksReady && isAuthenticated,
    placeholderData: keepPreviousData,
  });
}
