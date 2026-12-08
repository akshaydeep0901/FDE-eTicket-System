import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RegisterForm } from "@/features/auth/RegisterForm";
import { getAccessToken } from "@/features/auth/token-manager";
import * as setupModule from "./setup";
import { renderWithProviders } from "./test-utils";

describe("RegisterForm", () => {
  it("validates password strength and creates an account via MSW", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText(/Full name/i), "Jordan Taylor");
    await user.type(screen.getByLabelText(/Email address/i), "jordan@ticketmint.dev");
    await user.type(screen.getByLabelText(/^Password/i), "weak");
    await user.click(screen.getByRole("button", { name: /Create Account/i }));

    expect(await screen.findByText(/Password must be at least 8 characters/i)).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/^Password/i);
    await user.clear(passwordInput);
    await user.type(passwordInput, "StrongPass1");
    await user.click(screen.getByRole("button", { name: /Create Account/i }));

    await waitFor(() => {
      expect(setupModule.mockRouterReplace).toHaveBeenCalledWith("/orders");
    });
    expect(getAccessToken()).toMatch(/^mock_jwt_/);
  });
});
