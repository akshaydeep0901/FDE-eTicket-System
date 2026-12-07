"use client";

import { Calendar, MapPin, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { OrderDto } from "@/contracts";
import { CATEGORY_LABELS, ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency, formatEventDate, formatTicketNumber } from "@/lib/format";

export function TicketPassModal({
  order,
  onClose,
}: {
  order: OrderDto | null;
  onClose: () => void;
}) {
  if (!order) return null;

  const statusTone =
    order.status === "confirmed" ? "success" : order.status === "pending" ? "warning" : "danger";
  const totalTickets = order.items.reduce((sum, item) => sum + item.numbers.length, 0);

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={`Order Details • ${order.orderCode}`}
      description={`Placed on ${formatEventDate(order.createdAt)}`}
      maxWidthClassName="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Buyer</p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">{order.buyerName}</p>
            <p className="text-xs text-slate-600">{order.buyerEmail}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Order Summary</p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">{totalTickets} ticket(s)</p>
            <p className="font-mono text-xs text-slate-600">ID: {order.id}</p>
          </div>
          <div className="flex flex-col items-start gap-1 sm:items-end">
            <Badge tone={statusTone}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</Badge>
            <p className="text-lg font-extrabold text-slate-900">
              {formatCurrency(order.totalAmountCents, order.currency)}
            </p>
          </div>
        </div>

        <ul className="flex flex-col gap-4">
          {order.items.map((item) => {
            const itemSubtotal = item.unitPriceCents * item.numbers.length;
            const categoryLabel = CATEGORY_LABELS[item.category] ?? item.category;

            return (
              <li
                key={item.eventId}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-950 px-5 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    <span className="text-sm font-bold">{item.eventTitle}</span>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-100">
                    {item.mode === "numbered-draw" ? "Numbered Draw" : categoryLabel}
                  </span>
                </div>

                <div className="p-5">
                  <div className="grid gap-3 text-xs text-slate-600 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                      <span>{formatEventDate(item.startsAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                      <span>{item.venue}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Ordered Numbers &amp; Ticket Holders
                    </p>
                    <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {item.numbers.map((num, idx) => {
                        const holder = item.holders[idx];
                        return (
                          <li
                            key={num}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="rounded-md bg-indigo-50 px-2 py-1 font-mono text-sm font-extrabold text-indigo-900 ring-1 ring-indigo-200">
                                {formatTicketNumber(num)}
                              </span>
                              {holder && (
                                <div>
                                  <p className="font-semibold text-slate-900">{holder.fullName}</p>
                                  <p className="text-slate-500">{holder.email}</p>
                                </div>
                              )}
                            </div>
                            <span className="font-semibold text-slate-700">
                              {formatCurrency(item.unitPriceCents, order.currency)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-600">
                      {item.numbers.length} &times;{" "}
                      {formatCurrency(item.unitPriceCents, order.currency)}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      Subtotal: {formatCurrency(itemSubtotal, order.currency)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <div className="text-sm">
            <span className="text-slate-600">Total Paid: </span>
            <span className="font-extrabold text-slate-900">
              {formatCurrency(order.totalAmountCents, order.currency)}
            </span>
          </div>
          <div className="no-print flex gap-2">
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
