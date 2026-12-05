"use client";

import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  selectCartTotalCents,
  selectCartTotalTickets,
  useCartStore,
} from "@/features/cart/cart-store";
import { formatCurrency, formatShortDate, formatTicketNumber } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";

export function CartDrawer() {
  const router = useRouter();
  const hydrated = useHydrated();

  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const removeNumber = useCartStore((s) => s.removeNumber);
  const removeEventItem = useCartStore((s) => s.removeEventItem);
  const totalTickets = useCartStore(selectCartTotalTickets);
  const totalCents = useCartStore(selectCartTotalCents);

  if (!hydrated) return null;

  const handleCheckout = () => {
    closeDrawer();
    router.push("/checkout");
  };

  return (
    <Modal
      open={isOpen}
      onClose={closeDrawer}
      title={`Selected Tickets (${totalTickets})`}
      description="Review your chosen event or draw numbers before checkout."
      maxWidthClassName="max-w-xl"
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="No tickets selected yet"
          description="Browse the e-ticket catalogue and pick available numbers from an event or lucky draw."
          action={
            <Button
              onClick={() => {
                closeDrawer();
                router.push("/");
              }}
            >
              Explore Events &amp; Draws
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              const subtotal = item.event.priceCents * item.selectedNumbers.length;
              const padLen = item.event.maxPerOrder >= 10 ? 3 : 2;

              return (
                <li
                  key={item.event.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">{item.event.title}</h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.event.venue} &bull; {formatShortDate(item.event.startsAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeEventItem(item.event.id)}
                      aria-label={`Remove ${item.event.title} from selection`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.selectedNumbers.map((num) => (
                      <span
                        key={num}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-800"
                      >
                        {formatTicketNumber(num, padLen)}
                        <button
                          type="button"
                          onClick={() => removeNumber(item.event.id, num)}
                          aria-label={`Remove ticket number ${num} from ${item.event.title}`}
                          className="rounded p-0.5 text-indigo-600 hover:bg-indigo-200/70 hover:text-indigo-900 cursor-pointer"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-xs text-slate-600">
                    <span>
                      {item.selectedNumbers.length} &times;{" "}
                      {formatCurrency(item.event.priceCents, item.event.currency)}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(subtotal, item.event.currency)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="text-sm font-medium text-slate-600">Estimated Total</span>
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(totalCents)}
            </span>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeDrawer}>
              Continue browsing
            </Button>
            <Button onClick={handleCheckout} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Proceed to Checkout
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
