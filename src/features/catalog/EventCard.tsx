import { Calendar, MapPin, Sparkles, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { EventDto } from "@/contracts";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatEventDate } from "@/lib/format";

export interface EventCardProps {
  event: EventDto;
  priorityImage?: boolean;
}

export function EventCard({ event, priorityImage = false }: EventCardProps) {
  const availabilityRatio = Math.max(
    0,
    Math.min(100, Math.round((event.availableTickets / event.totalTickets) * 100))
  );
  const categoryLabel = CATEGORY_LABELS[event.category] ?? event.category;
  const isDraw = event.mode === "numbered-draw";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
      <Link
        href={`/events/${event.slug}`}
        className="relative block aspect-16/9 overflow-hidden bg-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600"
      >
        <Image
          src={event.imageUrl}
          alt={`${event.title} poster`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priorityImage}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge tone={isDraw ? "warning" : "indigo"}>
            {isDraw ? "Numbered Draw" : categoryLabel}
          </Badge>
          {event.featured && (
            <Badge tone="success">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold leading-snug text-slate-900">
            <Link
              href={`/events/${event.slug}`}
              className="hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
            >
              {event.title}
            </Link>
          </h2>
          <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-extrabold text-slate-900">
            {formatCurrency(event.priceCents, event.currency)}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{event.subtitle}</p>

        {event.prizePool && (
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            {event.prizePool}
          </p>
        )}

        <dl className="mt-4 flex flex-col gap-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Date</dt>
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <dd>{formatEventDate(event.startsAt)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Venue</dt>
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <dd className="truncate">
              {event.venue}, {event.city}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              {event.availableTickets} of {event.totalTickets} numbers left
            </span>
            <span className="text-slate-500">{availabilityRatio}% open</span>
          </div>
          <div
            aria-hidden="true"
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${availabilityRatio}%` }}
            />
          </div>

          <Link
            href={`/events/${event.slug}`}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            Select Numbers &amp; Buy
          </Link>
        </div>
      </div>
    </article>
  );
}
