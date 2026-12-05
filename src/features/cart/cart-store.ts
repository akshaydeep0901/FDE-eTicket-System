"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { EventCategory, EventMode } from "@/contracts";

export interface CartEventMeta {
  id: string;
  slug: string;
  title: string;
  category: EventCategory;
  mode: EventMode;
  venue: string;
  startsAt: string;
  priceCents: number;
  currency: string;
  maxPerOrder: number;
}

export interface CartItem {
  event: CartEventMeta;
  selectedNumbers: number[];
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleNumber: (
    event: CartEventMeta,
    ticketNumber: number
  ) => { status: "added" | "removed" | "limit-reached" };
  setEventNumbers: (event: CartEventMeta, numbers: number[]) => void;
  removeNumber: (eventId: string, ticketNumber: number) => void;
  removeEventItem: (eventId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      toggleNumber: (event, ticketNumber) => {
        const currentItems = get().items;
        const existingIndex = currentItems.findIndex((item) => item.event.id === event.id);

        if (existingIndex === -1) {
          set({
            items: [...currentItems, { event, selectedNumbers: [ticketNumber] }],
          });
          return { status: "added" };
        }

        const existing = currentItems[existingIndex]!;
        const alreadySelected = existing.selectedNumbers.includes(ticketNumber);

        if (alreadySelected) {
          const nextNumbers = existing.selectedNumbers.filter((n) => n !== ticketNumber);
          const nextItems =
            nextNumbers.length === 0
              ? currentItems.filter((item) => item.event.id !== event.id)
              : currentItems.map((item, idx) =>
                  idx === existingIndex ? { ...item, selectedNumbers: nextNumbers } : item
                );
          set({ items: nextItems });
          return { status: "removed" };
        }

        if (existing.selectedNumbers.length >= event.maxPerOrder) {
          return { status: "limit-reached" };
        }

        const nextNumbers = [...existing.selectedNumbers, ticketNumber].sort((a, b) => a - b);
        set({
          items: currentItems.map((item, idx) =>
            idx === existingIndex ? { event, selectedNumbers: nextNumbers } : item
          ),
        });
        return { status: "added" };
      },

      setEventNumbers: (event, numbers) => {
        const clamped = Array.from(new Set(numbers))
          .slice(0, event.maxPerOrder)
          .sort((a, b) => a - b);

        set((state) => {
          const withoutEvent = state.items.filter((item) => item.event.id !== event.id);
          if (clamped.length === 0) {
            return { items: withoutEvent };
          }
          return {
            items: [...withoutEvent, { event, selectedNumbers: clamped }],
          };
        });
      },

      removeNumber: (eventId, ticketNumber) => {
        set((state) => ({
          items: state.items
            .map((item) =>
              item.event.id === eventId
                ? {
                    ...item,
                    selectedNumbers: item.selectedNumbers.filter((n) => n !== ticketNumber),
                  }
                : item
            )
            .filter((item) => item.selectedNumbers.length > 0),
        }));
      },

      removeEventItem: (eventId) => {
        set((state) => ({
          items: state.items.filter((item) => item.event.id !== eventId),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "ticketmint_cart_v1",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function selectCartTotalTickets(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.selectedNumbers.length, 0);
}

export function selectCartTotalCents(state: CartState): number {
  return state.items.reduce(
    (sum, item) => sum + item.event.priceCents * item.selectedNumbers.length,
    0
  );
}
