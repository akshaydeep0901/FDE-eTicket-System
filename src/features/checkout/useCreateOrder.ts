"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateOrderRequestDto, OrderDto } from "@/contracts";
import { ordersService } from "@/services/api/orders.service";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, Error, CreateOrderRequestDto>({
    mutationFn: (payload) => ordersService.createOrder(payload),
    onSuccess: (_order, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["events"] });
      for (const item of variables.items) {
        void queryClient.invalidateQueries({ queryKey: ["event-numbers", item.eventId] });
      }
    },
  });
}
