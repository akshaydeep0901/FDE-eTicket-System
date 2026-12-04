import { z } from "zod";
import { createPaginatedResponseSchema } from "./common.contract";

export const EventCategorySchema = z.enum(["lucky-draw", "concert", "sports", "conference"]);
export type EventCategory = z.infer<typeof EventCategorySchema>;

export const EventModeSchema = z.enum(["numbered-draw", "seated-event"]);
export type EventMode = z.infer<typeof EventModeSchema>;

export const EventSortSchema = z.enum(["featured", "date-asc", "price-asc", "price-desc"]);
export type EventSort = z.infer<typeof EventSortSchema>;

export const EventSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  description: z.string(),
  category: EventCategorySchema,
  mode: EventModeSchema,
  venue: z.string(),
  city: z.string(),
  startsAt: z.string(),
  drawClosesAt: z.string().optional(),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().default("USD"),
  imageUrl: z.string(),
  totalTickets: z.number().int().positive(),
  availableTickets: z.number().int().nonnegative(),
  maxPerOrder: z.number().int().positive(),
  featured: z.boolean().default(false),
  prizePool: z.string().optional(),
});
export type EventDto = z.infer<typeof EventSchema>;

export const PaginatedEventsSchema = createPaginatedResponseSchema(EventSchema);
export type PaginatedEventsDto = z.infer<typeof PaginatedEventsSchema>;

export const EventListQuerySchema = z.object({
  search: z.string().optional(),
  category: z.union([EventCategorySchema, z.literal("all")]).optional(),
  sort: EventSortSchema.optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(6),
});
export type EventListQueryDto = z.input<typeof EventListQuerySchema>;

export const TicketNumberStatusSchema = z.enum(["available", "taken"]);
export type TicketNumberStatus = z.infer<typeof TicketNumberStatusSchema>;

export const TicketNumberSlotSchema = z.object({
  number: z.number().int().positive(),
  label: z.string(),
  status: TicketNumberStatusSchema,
  section: z.string().optional(),
});
export type TicketNumberSlotDto = z.infer<typeof TicketNumberSlotSchema>;

export const EventNumbersResponseSchema = z.object({
  eventId: z.string(),
  total: z.number().int().nonnegative(),
  availableCount: z.number().int().nonnegative(),
  slots: z.array(TicketNumberSlotSchema),
});
export type EventNumbersResponseDto = z.infer<typeof EventNumbersResponseSchema>;
