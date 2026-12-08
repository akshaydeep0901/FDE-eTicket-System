import { describe, expect, it } from "vitest";
import {
  selectCartTotalCents,
  selectCartTotalTickets,
  useCartStore,
  type CartEventMeta,
} from "@/features/cart/cart-store";

const sampleEvent: CartEventMeta = {
  id: "evt_monsoon_402",
  slug: "mega-monsoon-lucky-draw-402",
  title: "Mega Monsoon Lucky Draw #402",
  category: "lucky-draw",
  mode: "numbered-draw",
  venue: "Central Civic Auditorium",
  startsAt: "2027-02-18T19:00:00.000Z",
  priceCents: 1500,
  currency: "USD",
  maxPerOrder: 3,
};

describe("useCartStore", () => {
  it("adds, sorts, and removes selected ticket numbers", () => {
    const store = useCartStore.getState();

    expect(store.toggleNumber(sampleEvent, 25)).toEqual({ status: "added" });
    expect(store.toggleNumber(sampleEvent, 5)).toEqual({ status: "added" });

    let state = useCartStore.getState();
    expect(state.items[0]?.selectedNumbers).toEqual([5, 25]);
    expect(selectCartTotalTickets(state)).toBe(2);
    expect(selectCartTotalCents(state)).toBe(3000);

    expect(store.toggleNumber(sampleEvent, 5)).toEqual({ status: "removed" });
    state = useCartStore.getState();
    expect(state.items[0]?.selectedNumbers).toEqual([25]);

    expect(store.toggleNumber(sampleEvent, 25)).toEqual({ status: "removed" });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("enforces maxPerOrder when adding numbers", () => {
    const store = useCartStore.getState();
    store.toggleNumber(sampleEvent, 1);
    store.toggleNumber(sampleEvent, 2);
    store.toggleNumber(sampleEvent, 3);

    const fourth = store.toggleNumber(sampleEvent, 4);
    expect(fourth).toEqual({ status: "limit-reached" });
    expect(useCartStore.getState().items[0]?.selectedNumbers).toEqual([1, 2, 3]);
  });

  it("supports setEventNumbers deduplication, removeNumber, removeEventItem, and clearCart", () => {
    const store = useCartStore.getState();
    store.setEventNumbers(sampleEvent, [12, 4, 12, 99, 7]);

    expect(useCartStore.getState().items[0]?.selectedNumbers).toEqual([4, 12, 99]);

    store.removeNumber(sampleEvent.id, 12);
    expect(useCartStore.getState().items[0]?.selectedNumbers).toEqual([4, 99]);

    store.removeEventItem(sampleEvent.id);
    expect(useCartStore.getState().items).toHaveLength(0);

    store.toggleNumber(sampleEvent, 8);
    store.clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
