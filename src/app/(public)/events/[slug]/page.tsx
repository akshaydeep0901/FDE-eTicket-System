import { ArrowLeft, Calendar, MapPin, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { NumberPickerPanel } from "@/features/ticket-picker/NumberPickerPanel";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency, formatEventDate } from "@/lib/format";
import { getEventBySlugServer, getStaticEventSlugsServer } from "@/services/api/events.server";

export async function generateStaticParams() {
  return getStaticEventSlugsServer();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlugServer(slug);

  if (!event) {
    return { title: "Event Not Found" };
  }

  return {
    title: event.title,
    description: event.subtitle,
  };
}

async function EventDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEventBySlugServer(slug);

  if (!event) {
    notFound();
  }

  const categoryLabel = CATEGORY_LABELS[event.category] ?? event.category;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to E-Ticket Catalogue
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="relative aspect-16/9 bg-slate-900">
              <Image
                src={event.imageUrl}
                alt={`${event.title} banner`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="p-6">
              <div className="flex flex-wrap gap-2">
                <Badge tone={event.mode === "numbered-draw" ? "warning" : "indigo"}>
                  {event.mode === "numbered-draw" ? "Numbered Lucky Draw" : categoryLabel}
                </Badge>
                <Badge tone="neutral">
                  {formatCurrency(event.priceCents, event.currency)} / ticket
                </Badge>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {event.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{event.description}</p>

              {event.prizePool && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-bold text-amber-950">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  Prize Pool: {event.prizePool}
                </div>
              )}

              <dl className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-5 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase">
                      Event / Draw Time
                    </dt>
                    <dd className="font-medium">{formatEventDate(event.startsAt)}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase">Venue</dt>
                    <dd className="font-medium">
                      {event.venue}, {event.city}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase">Total Pool</dt>
                    <dd className="font-medium">{event.totalTickets} serialized numbers</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 uppercase">
                      Order Guarantee
                    </dt>
                    <dd className="font-medium">Atomic number lock at checkout</dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <NumberPickerPanel event={event} />
        </div>
      </div>
    </div>
  );
}

export default function EventDetailPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="mb-6 h-5 w-48" />
          <div className="grid gap-8 lg:grid-cols-12">
            <Skeleton className="h-[520px] lg:col-span-5" />
            <Skeleton className="h-[520px] lg:col-span-7" />
          </div>
        </div>
      }
    >
      <EventDetailContent params={props.params} />
    </Suspense>
  );
}
