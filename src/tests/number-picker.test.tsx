import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { NumberPickerPanel } from "@/features/ticket-picker/NumberPickerPanel";
import { SEED_EVENTS } from "@/mocks/seed";
import { renderWithProviders } from "./test-utils";

const silverDrawEvent = SEED_EVENTS.find((e) => e.id === "evt_silver_draw")!;

describe("NumberPickerPanel", () => {
  it("loads numbers via MSW, toggles available numbers, and updates subtotal", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NumberPickerPanel event={silverDrawEvent} />);

    // Wait for available number button #01 to load
    const numOneBtn = await screen.findByRole("button", { name: /Number 01, available/i });
    expect(numOneBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(numOneBtn);

    expect(await screen.findByRole("button", { name: /Number 01, selected/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByText(/Your Selected Numbers \(1\/8\)/i)).toBeInTheDocument();
    expect(screen.getByText("$10")).toBeInTheDocument();
  });

  it("supports Quick Pick and Clear actions", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NumberPickerPanel event={silverDrawEvent} />);

    const quickPick3 = await screen.findByRole("button", { name: /Quick Pick 3/i });
    await waitFor(() => expect(quickPick3).toBeEnabled());

    await user.click(quickPick3);
    expect(await screen.findByText(/Your Selected Numbers \(3\/8\)/i)).toBeInTheDocument();
    expect(screen.getByText("$30")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Clear/i }));
    expect(screen.getByText(/Your Selected Numbers \(0\/8\)/i)).toBeInTheDocument();
  });

  it("disables taken numbers and filters by search term", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NumberPickerPanel event={silverDrawEvent} />);

    const takenBtn = await screen.findByRole("button", { name: /Number 07, unavailable/i });
    expect(takenBtn).toBeDisabled();

    const searchInput = screen.getByLabelText(/Find specific ticket number/i);
    await user.type(searchInput, "02");

    expect(
      await screen.findByRole("button", { name: /Number 02, available/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Number 01,/i })).not.toBeInTheDocument();
  });
});
