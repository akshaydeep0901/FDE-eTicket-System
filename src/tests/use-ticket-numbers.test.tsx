import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTicketNumbers } from "@/features/ticket-picker/useTicketNumbers";
import { TestProviders } from "./test-utils";

describe("useTicketNumbers", () => {
  it("fetches available and taken number slots for an event via MSW", async () => {
    const { result } = renderHook(() => useTicketNumbers("evt_silver_draw"), {
      wrapper: TestProviders,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.eventId).toBe("evt_silver_draw");
    expect(result.current.data?.total).toBe(90);
    expect(result.current.data?.slots.some((s) => s.status === "available")).toBe(true);
    expect(result.current.data?.slots.some((s) => s.status === "taken")).toBe(true);
  });
});
