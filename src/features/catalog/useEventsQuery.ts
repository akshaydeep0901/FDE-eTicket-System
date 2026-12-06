"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMocksReady } from "@/components/providers/AppProviders";
import type { EventListQueryDto, PaginatedEventsDto } from "@/contracts";
import { eventsService } from "@/services/api/events.service";

export function useEventsQuery(
  query: EventListQueryDto,
  initialUnfilteredData?: PaginatedEventsDto
) {
  const mocksReady = useMocksReady();
  const isUnfilteredFirstPage =
    (query.page ?? 1) === 1 &&
    (!query.category || query.category === "all") &&
    !query.search &&
    (!query.sort || query.sort === "featured");

  return useQuery({
    queryKey: ["events", query],
    queryFn: ({ signal }) => eventsService.listEvents(query, signal),
    enabled: mocksReady,
    placeholderData: keepPreviousData,
    initialData: isUnfilteredFirstPage ? initialUnfilteredData : undefined,
  });
}
