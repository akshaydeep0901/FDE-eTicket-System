"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowRight, Dices, Search, ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/ToastProvider";
import type { EventDto, TicketNumberSlotDto } from "@/contracts";
import { useCartStore, type CartEventMeta } from "@/features/cart/cart-store";
import { cn } from "@/lib/cn";
import { formatCurrency, formatTicketNumber } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { NumberCell } from "./NumberCell";
import { useTicketNumbers } from "./useTicketNumbers";

const GRID_COLUMNS = 5;
const ROW_HEIGHT_PX = 58;

export function NumberPickerPanel({ event }: { event: EventDto }) {
  const router = useRouter();
  const { showToast } = useToast();
  const hydrated = useHydrated();
  const scrollParentRef = useRef<HTMLDivElement>(null);

  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available">("all");
  const [numberSearch, setNumberSearch] = useState("");

  const { data, isLoading, isError, error, refetch } = useTicketNumbers(event.id);

  const cartItems = useCartStore((s) => s.items);
  const toggleNumber = useCartStore((s) => s.toggleNumber);
  const setEventNumbers = useCartStore((s) => s.setEventNumbers);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const eventMeta = useMemo<CartEventMeta>(
    () => ({
      id: event.id,
      slug: event.slug,
      title: event.title,
      category: event.category,
      mode: event.mode,
      venue: event.venue,
      startsAt: event.startsAt,
      priceCents: event.priceCents,
      currency: event.currency,
      maxPerOrder: event.maxPerOrder,
    }),
    [event]
  );

  const selectedNumbers = useMemo(() => {
    if (!hydrated) return [];
    return cartItems.find((item) => item.event.id === event.id)?.selectedNumbers ?? [];
  }, [cartItems, event.id, hydrated]);

  const selectedSet = useMemo(() => new Set(selectedNumbers), [selectedNumbers]);

  const filteredSlots = useMemo(() => {
    const slots = data?.slots ?? [];
    const term = numberSearch.trim();
    return slots.filter((slot) => {
      if (availabilityFilter === "available" && slot.status !== "available") {
        return false;
      }
      if (term) {
        return slot.label.includes(term) || String(slot.number).includes(term);
      }
      return true;
    });
  }, [availabilityFilter, data?.slots, numberSearch]);

  const rows = useMemo(() => {
    const chunked: TicketNumberSlotDto[][] = [];
    for (let i = 0; i < filteredSlots.length; i += GRID_COLUMNS) {
      chunked.push(filteredSlots.slice(i, i + GRID_COLUMNS));
    }
    return chunked;
  }, [filteredSlots]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => ROW_HEIGHT_PX,
    overscan: 4,
    initialRect: { width: 640, height: 380 },
  });

  const handleToggle = useCallback(
    (ticketNumber: number) => {
      const result = toggleNumber(eventMeta, ticketNumber);
      if (result.status === "limit-reached") {
        showToast(`Maximum ${event.maxPerOrder} tickets per order for this event.`, "info");
      }
    },
    [event.maxPerOrder, eventMeta, showToast, toggleNumber]
  );

  const handleQuickPick = (count: number) => {
    const slots = data?.slots ?? [];
    const availablePool = slots
      .filter((s) => s.status === "available" && !selectedSet.has(s.number))
      .map((s) => s.number);

    const remainingCapacity = event.maxPerOrder - selectedNumbers.length;
    const pickCount = Math.min(count, remainingCapacity, availablePool.length);

    if (pickCount <= 0) {
      showToast(
        remainingCapacity <= 0
          ? `You already selected the maximum of ${event.maxPerOrder} tickets.`
          : "No additional numbers available.",
        "info"
      );
      return;
    }

    const picked: number[] = [];
    const poolCopy = [...availablePool];
    for (let i = 0; i < pickCount; i += 1) {
      const randomIndex = Math.floor(Math.random() * poolCopy.length);
      const chosen = poolCopy.splice(randomIndex, 1)[0];
      if (chosen !== undefined) picked.push(chosen);
    }

    const merged = [...selectedNumbers, ...picked];
    setEventNumbers(eventMeta, merged);
    showToast(`Quick-picked ${picked.length} number(s).`, "success");
  };

  const subtotalCents = selectedNumbers.length * event.priceCents;
  const padLen = event.totalTickets >= 100 ? 3 : 2;

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Select Available {event.mode === "numbered-draw" ? "Draw Numbers" : "Ticket Slots"}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {data
              ? `${data.availableCount} of ${data.total} numbers available`
              : "Loading live availability..."}{" "}
            &bull; Max {event.maxPerOrder} per order
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-slate-300 bg-white" aria-hidden="true" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-indigo-700" aria-hidden="true" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-slate-200" aria-hidden="true" />
            Taken
          </span>
        </div>
      </div>

      {/* Controls: search, availability toggle, quick pick */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-xs">
            <label htmlFor="number-search" className="visually-hidden">
              Find specific ticket number
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="number-search"
              type="text"
              inputMode="numeric"
              value={numberSearch}
              onChange={(e) => setNumberSearch(e.target.value)}
              placeholder="Find number (e.g. 042)"
              className="min-h-10 w-full rounded-xl border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-600"
            />
          </div>

          <div
            className="flex rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Availability filter"
          >
            {(["all", "available"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={availabilityFilter === tab}
                onClick={() => setAvailabilityFilter(tab)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors",
                  availabilityFilter === tab
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {tab === "all" ? "All" : "Available"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isLoading || !data}
            onClick={() => handleQuickPick(1)}
            leftIcon={<Dices className="h-4 w-4 text-indigo-700" />}
          >
            Quick Pick 1
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isLoading || !data}
            onClick={() => handleQuickPick(3)}
            leftIcon={<Dices className="h-4 w-4 text-indigo-700" />}
          >
            Quick Pick 3
          </Button>
          {selectedNumbers.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEventNumbers(eventMeta, [])}
              leftIcon={<Trash2 className="h-4 w-4 text-rose-600" />}
              className="text-rose-700 hover:bg-rose-50"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Virtualized number grid */}
      {isError ? (
        <ErrorAlert
          title="Could not load ticket numbers"
          message={error instanceof Error ? error.message : "Failed to load availability."}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-5 gap-2.5">
          {Array.from({ length: 25 }).map((_, idx) => (
            <Skeleton key={idx} className="h-12 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          title="No matching ticket numbers"
          description="Try clearing the number search or switching to All numbers."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setNumberSearch("");
                setAvailabilityFilter("all");
              }}
            >
              Show all numbers
            </Button>
          }
        />
      ) : (
        <div
          ref={scrollParentRef}
          tabIndex={0}
          role="region"
          aria-label="Available ticket numbers grid"
          className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const rowSlots = rows[virtualRow.index] ?? [];
              return (
                <div
                  key={virtualRow.key}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="grid grid-cols-5 gap-2.5 pb-2.5"
                >
                  {rowSlots.map((slot) => (
                    <NumberCell
                      key={slot.number}
                      slot={slot}
                      isSelected={selectedSet.has(slot.number)}
                      onToggle={handleToggle}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selection summary & proceed bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-wide text-indigo-900 uppercase">
            Your Selected Numbers ({selectedNumbers.length}/{event.maxPerOrder})
          </p>
          {selectedNumbers.length === 0 ? (
            <p className="mt-1 text-sm text-slate-600">
              Tap any available number above or use Quick Pick to get started.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {selectedNumbers.map((num) => (
                <span
                  key={num}
                  className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-indigo-800 shadow-2xs ring-1 ring-indigo-200"
                >
                  {formatTicketNumber(num, padLen)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:items-end">
          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-600">Subtotal</span>
            <p className="text-xl font-extrabold text-slate-900">
              {formatCurrency(subtotalCents, event.currency)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={openDrawer}
              leftIcon={<ShoppingBag className="h-4 w-4" />}
            >
              View Cart
            </Button>
            <Button
              size="md"
              disabled={selectedNumbers.length === 0}
              onClick={() => router.push("/checkout")}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Proceed to Checkout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
