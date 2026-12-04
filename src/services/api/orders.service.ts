import {
  type CreateOrderRequestDto,
  OrderSchema,
  type OrderDto,
  type OrderListQueryDto,
  PaginatedOrdersSchema,
  type PaginatedOrdersDto,
} from "@/contracts";
import { apiClient } from "@/services/http/client";

export const ordersService = {
  async createOrder(payload: CreateOrderRequestDto): Promise<OrderDto> {
    const response = await apiClient.post("/orders", payload);
    return OrderSchema.parse(response.data);
  },

  async listOrders(
    query: OrderListQueryDto = {},
    signal?: AbortSignal
  ): Promise<PaginatedOrdersDto> {
    const response = await apiClient.get("/orders", {
      params: query,
      signal,
    });
    return PaginatedOrdersSchema.parse(response.data);
  },

  async getOrderById(orderId: string, signal?: AbortSignal): Promise<OrderDto> {
    const response = await apiClient.get(`/orders/${encodeURIComponent(orderId)}`, { signal });
    return OrderSchema.parse(response.data);
  },
};
