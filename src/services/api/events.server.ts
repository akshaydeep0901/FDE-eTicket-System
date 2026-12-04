import { cacheLife } from "next/cache";
import { EventSchema, PaginatedEventsSchema, type EventDto } from "@/contracts";
import { env } from "@/lib/env";
import { buildSeedSlotsForEvent, SEED_EVENTS } from "@/mocks/seed";

/**
 * Server-side data layer used by Next.js App Router Server Components (SSG/ISR).
 * When NEXT_PUBLIC_USE_MOCKS=false, this automatically queries the Node.js REST API.
 */
export async function getInitialCatalogEventsServer(): Promise<EventDto[]> {
  "use cache";
  cacheLife("minutes");

  if (!env.useMocks) {
    const response = await fetch(`${env.apiBaseUrl}/events?limit=24`, {
      next: { revalidate: 120 },
    });
    if (!response.ok) {
      throw new Error(`Failed to load events (${response.status})`);
    }
    const parsed = PaginatedEventsSchema.parse(await response.json());
    return parsed.items;
  }

  return SEED_EVENTS.map((event) => {
    const slots = buildSeedSlotsForEvent(event);
    return {
      ...event,
      availableTickets: slots.filter((s) => s.status === "available").length,
    };
  });
}

export async function getEventBySlugServer(slug: string): Promise<EventDto | null> {
  "use cache";
  cacheLife("minutes");

  if (!env.useMocks) {
    const response = await fetch(`${env.apiBaseUrl}/events/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Failed to fetch event ${slug}`);
    }
    return EventSchema.parse(await response.json());
  }

  const event = SEED_EVENTS.find((item) => item.slug === slug);
  if (!event) return null;

  const slots = buildSeedSlotsForEvent(event);
  return {
    ...event,
    availableTickets: slots.filter((s) => s.status === "available").length,
  };
}

export async function getStaticEventSlugsServer(): Promise<Array<{ slug: string }>> {
  const events = await getInitialCatalogEventsServer();
  return events.map((event) => ({ slug: event.slug }));
}
