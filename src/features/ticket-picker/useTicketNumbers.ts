"use client";

import { useQuery } from "@tanstack/react-query";
import { useMocksReady } from "@/components/providers/AppProviders";
import { eventsService } from "@/services/api/events.service";

export function useTicketNumbers(eventId: string) {
  const mocksReady = useMocksReady();

  return useQuery({
    queryKey: ["event-numbers", eventId],
    queryFn: ({ signal }) => eventsService.getEventNumbers(eventId, signal),
    enabled: mocksReady && Boolean(eventId),
    staleTime: 10_000,
  });
}
