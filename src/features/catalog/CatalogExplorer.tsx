"use client";

import { ChevronLeft, ChevronRight, Search, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { EventCategory, EventDto, EventSort } from "@/contracts";
import { CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { EventCard } from "./EventCard";
import { useEventsQuery } from "./useEventsQuery";

const CATEGORIES: Array<EventCategory | "all"> = [
  "all",
  "lucky-draw",
  "concert",
  "sports",
  "conference",
];

const PAGE_LIMIT = 6;

export function CatalogExplorer({ initialEvents }: { initialEvents: EventDto[] }) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [sort, setSort] = useState<EventSort>("featured");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const initialPaginated = {
    items: initialEvents.slice(0, PAGE_LIMIT),
    meta: {
      page: 1,
      limit: PAGE_LIMIT,
      total: initialEvents.length,
      totalPages: Math.max(1, Math.ceil(initialEvents.length / PAGE_LIMIT)),
    },
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useEventsQuery(
    {
      search: debouncedSearch || undefined,
      category,
      sort,
      page,
      limit: PAGE_LIMIT,
    },
    initialPaginated
  );

  const events = data?.items ?? [];
  const meta = data?.meta ?? initialPaginated.meta;

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setCategory("all");
    setSort("featured");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <search aria-label="Filter e-tickets">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <label htmlFor="catalog-search" className="visually-hidden">
              Search events, lucky draws, venues, or cities
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search draws, concerts, cities, or venues..."
              spellCheck={false}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Event categories">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCategory(cat);
                      setPage(1);
                    }}
                    className={cn(
                      "min-h-10 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600",
                      active
                        ? "bg-indigo-700 text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    )}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="text-xs font-semibold text-slate-600">
                Sort
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as EventSort);
                  setPage(1);
                }}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                <option value="featured">Featured First</option>
                <option value="date-asc">Soonest Date</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </search>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing <span className="font-semibold text-slate-900">{events.length}</span> of{" "}
          <span className="font-semibold text-slate-900">{meta.total}</span> e-ticket listings
        </p>
        {isFetching && <span className="text-xs font-medium text-indigo-700">Updating...</span>}
      </div>

      {isError && (
        <ErrorAlert
          title="Could not load e-ticket catalogue"
          message={error instanceof Error ? error.message : "Unknown error"}
          onRetry={() => void refetch()}
        />
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-96 w-full" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" />}
          title="No matching events or draws"
          description="Try clearing your search term or switching back to all categories."
          action={<Button onClick={handleResetFilters}>Reset filters</Button>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, idx) => (
            <EventCard key={event.id} event={event} priorityImage={idx < 3} />
          ))}
        </div>
      )}

      {meta.totalPages > 1 && (
        <nav
          aria-label="Catalogue pagination"
          className="mt-2 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3"
        >
          <p className="text-xs font-medium text-slate-600">
            Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
