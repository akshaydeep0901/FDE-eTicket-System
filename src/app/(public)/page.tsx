import { ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { CatalogExplorer } from "@/features/catalog/CatalogExplorer";
import { getInitialCatalogEventsServer } from "@/services/api/events.server";

async function CatalogContent() {
  const initialEvents = await getInitialCatalogEventsServer();
  return <CatalogExplorer initialEvents={initialEvents} />;
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8 overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-indigo-950 to-indigo-800 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-100">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Instant Digital E-Tickets &amp; Verified Lucky Draws
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Pick your exact numbers. Lock in your pass.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-indigo-100/90 sm:text-lg">
            Browse live concerts, championships, and numbered raffle draws. Inspect every available
            number in real time and manage all your confirmed tickets in one account.
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium text-indigo-100 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="h-4 w-4 text-sky-300" aria-hidden="true" />
              Real-time number availability
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Atomic order confirmation
            </span>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-96 w-full" />
            ))}
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
    </div>
  );
}
