import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { setAccessToken } from "@/features/auth/token-manager";
import { useCartStore } from "@/features/cart/cart-store";
import { CheckoutForm } from "@/features/checkout/CheckoutForm";
import { OrdersTable } from "@/features/orders/OrdersTable";
import { SEED_EVENTS } from "@/mocks/seed";
import * as setupModule from "./setup";
import { renderWithProviders } from "./test-utils";

const silverEvent = SEED_EVENTS.find((e) => e.id === "evt_silver_draw")!;

describe("CheckoutForm & OrdersTable", () => {
  it("submits checkout with field array holders, clears cart, and creates order via MSW", async () => {
    const user = userEvent.setup();
    setAccessToken("mock_jwt_usr_demo_01");

    useCartStore.getState().setEventNumbers(
      {
        id: silverEvent.id,
        slug: silverEvent.slug,
        title: silverEvent.title,
        category: silverEvent.category,
        mode: silverEvent.mode,
        venue: silverEvent.venue,
        startsAt: silverEvent.startsAt,
        priceCents: silverEvent.priceCents,
        currency: silverEvent.currency,
        maxPerOrder: silverEvent.maxPerOrder,
      },
      [1, 2]
    );

    renderWithProviders(<CheckoutForm />);

    // Wait for auth bootstrap to populate buyer fields
    await waitFor(() => {
      expect(screen.getByLabelText(/^Full name/i)).toHaveValue("Alex Mercer");
    });

    await user.type(screen.getByLabelText(/Contact phone number/i), "+15551234567");
    await user.click(screen.getByRole("button", { name: /Use my details for all/i }));
    await user.click(screen.getByRole("button", { name: /Place Order/i }));

    await waitFor(() => {
      expect(setupModule.mockRouterReplace).toHaveBeenCalledWith(
        expect.stringMatching(/^\/orders\?highlight=ord_/)
      );
    });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("handles 409 Conflict when attempting to checkout an already taken number", async () => {
    const user = userEvent.setup();
    setAccessToken("mock_jwt_usr_demo_01");

    // #7 is pre-taken in seed data
    useCartStore.getState().setEventNumbers(
      {
        id: silverEvent.id,
        slug: silverEvent.slug,
        title: silverEvent.title,
        category: silverEvent.category,
        mode: silverEvent.mode,
        venue: silverEvent.venue,
        startsAt: silverEvent.startsAt,
        priceCents: silverEvent.priceCents,
        currency: silverEvent.currency,
        maxPerOrder: silverEvent.maxPerOrder,
      },
      [7]
    );

    renderWithProviders(<CheckoutForm />);

    await waitFor(() => {
      expect(screen.getByLabelText(/^Full name/i)).toHaveValue("Alex Mercer");
    });

    await user.type(screen.getByLabelText(/Contact phone number/i), "+15551234567");
    await user.click(screen.getByRole("button", { name: /Use my details for all/i }));
    await user.click(screen.getByRole("button", { name: /Place Order/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/were just claimed/i);
    expect(useCartStore.getState().items).toHaveLength(1);
  });

  it("renders user orders in TanStack Table, filters by status, and opens TicketPassModal", async () => {
    const user = userEvent.setup();
    setAccessToken("mock_jwt_usr_demo_01");

    renderWithProviders(<OrdersTable />);

    expect(await screen.findByText("TM-2026-8410")).toBeInTheDocument();
    expect(screen.getByText("TM-2026-8295")).toBeInTheDocument();

    // Filter to Pending
    await user.selectOptions(screen.getByLabelText(/Status/i), "pending");
    await waitFor(() => {
      expect(screen.queryByText("TM-2026-8410")).not.toBeInTheDocument();
    });
    expect(screen.getByText("TM-2026-8011")).toBeInTheDocument();

    // Open order details modal
    await user.click(screen.getByRole("button", { name: /View Order/i }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/Order Details • TM-2026-8011/i)).toBeInTheDocument();
    expect(within(dialog).getByText("#007")).toBeInTheDocument();
    expect(within(dialog).getByText(/Ordered Numbers & Ticket Holders/i)).toBeInTheDocument();
  });
});
