import {
  EventNumbersResponseSchema,
  type EventNumbersResponseDto,
  EventSchema,
  type EventDto,
  type EventListQueryDto,
  PaginatedEventsSchema,
  type PaginatedEventsDto,
} from "@/contracts";
import { apiClient } from "@/services/http/client";

export const eventsService = {
  async listEvents(
    query: EventListQueryDto = {},
    signal?: AbortSignal
  ): Promise<PaginatedEventsDto> {
    const response = await apiClient.get("/events", {
      params: query,
      signal,
    });
    return PaginatedEventsSchema.parse(response.data);
  },

  async getEventBySlug(slug: string, signal?: AbortSignal): Promise<EventDto> {
    const response = await apiClient.get(`/events/${encodeURIComponent(slug)}`, { signal });
    return EventSchema.parse(response.data);
  },

  async getEventNumbers(eventId: string, signal?: AbortSignal): Promise<EventNumbersResponseDto> {
    const response = await apiClient.get(`/events/${encodeURIComponent(eventId)}/numbers`, {
      signal,
    });
    return EventNumbersResponseSchema.parse(response.data);
  },
};
