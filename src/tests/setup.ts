import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { clearSessionStorageState } from "@/features/auth/token-manager";
import { useCartStore } from "@/features/cart/cart-store";
import { resetMockDb } from "@/mocks/mock-db";
import { server } from "@/mocks/server";

export const mockRouterPush = vi.fn();
export const mockRouterReplace = vi.fn();
export const mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
    back: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => mockSearchParams,
}));

// jsdom polyfill for native <dialog> methods used by Modal
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}

// jsdom lacks ResizeObserver and layout geometry used by @tanstack/react-virtual
if (typeof ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof HTMLElement !== "undefined") {
  Object.defineProperty(HTMLElement.prototype, "clientHeight", {
    configurable: true,
    value: 380,
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    value: 640,
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    value: 380,
  });
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    value: 640,
  });
  HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
    return {
      width: 640,
      height: 380,
      top: 0,
      left: 0,
      right: 640,
      bottom: 380,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    };
  };
}

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockDb();
  useCartStore.getState().clearCart();
  useCartStore.getState().closeDrawer();
  clearSessionStorageState();
  window.localStorage.clear();
  window.sessionStorage.clear();
  mockRouterPush.mockReset();
  mockRouterReplace.mockReset();
});

afterAll(() => {
  server.close();
});
