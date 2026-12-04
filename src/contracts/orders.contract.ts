import { z } from "zod";
import { createPaginatedResponseSchema } from "./common.contract";
import { EventCategorySchema, EventModeSchema } from "./events.contract";

export const OrderStatusSchema = z.enum(["confirmed", "pending", "cancelled"]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const TicketHolderSchema = z.object({
  fullName: z.string().trim().min(2, "Holder name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid holder email."),
});
export type TicketHolderDto = z.infer<typeof TicketHolderSchema>;

export const CreateOrderItemSchema = z.object({
  eventId: z.string().min(1),
  selectedNumbers: z
    .array(z.number().int().positive())
    .min(1, "Select at least one ticket number."),
  holders: z.array(TicketHolderSchema).min(1),
});
export type CreateOrderItemDto = z.infer<typeof CreateOrderItemSchema>;

export const CreateOrderRequestSchema = z.object({
  buyerName: z.string().trim().min(2, "Buyer name is required."),
  buyerEmail: z.string().trim().email("Valid email is required."),
  buyerPhone: z.string().trim().min(7, "Enter a valid contact number.").max(20),
  acceptTerms: z.literal(true, {
    error: "Please accept the ticket & draw terms to continue.",
  }),
  items: z.array(CreateOrderItemSchema).min(1, "Your cart is empty."),
});
export type CreateOrderRequestDto = z.infer<typeof CreateOrderRequestSchema>;

export const OrderTicketItemSchema = z.object({
  eventId: z.string(),
  eventSlug: z.string(),
  eventTitle: z.string(),
  category: EventCategorySchema,
  mode: EventModeSchema,
  venue: z.string(),
  startsAt: z.string(),
  unitPriceCents: z.number().int().nonnegative(),
  numbers: z.array(z.number().int().positive()),
  holders: z.array(TicketHolderSchema),
});
export type OrderTicketItemDto = z.infer<typeof OrderTicketItemSchema>;

export const OrderSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  userId: z.string(),
  buyerName: z.string(),
  buyerEmail: z.string().email(),
  status: OrderStatusSchema,
  totalAmountCents: z.number().int().nonnegative(),
  currency: z.string(),
  createdAt: z.string(),
  items: z.array(OrderTicketItemSchema),
});
export type OrderDto = z.infer<typeof OrderSchema>;

export const PaginatedOrdersSchema = createPaginatedResponseSchema(OrderSchema);
export type PaginatedOrdersDto = z.infer<typeof PaginatedOrdersSchema>;

export const OrderListQuerySchema = z.object({
  search: z.string().optional(),
  status: z.union([OrderStatusSchema, z.literal("all")]).optional(),
  sortBy: z.enum(["createdAt", "totalAmountCents", "status"]).optional(),
  sortDir: z.enum(["asc", "desc"]).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(10),
});
export type OrderListQueryDto = z.input<typeof OrderListQuerySchema>;
