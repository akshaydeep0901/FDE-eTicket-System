import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LoginForm } from "@/features/auth/LoginForm";
import { getAccessToken } from "@/features/auth/token-manager";
import { renderWithProviders } from "./test-utils";
import * as setupModule from "./setup";

describe("LoginForm", () => {
  it("shows validation messages on empty submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /^Sign In$/i }));

    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Password must be at least 6 characters/i)).toBeInTheDocument();
  });

  it("signs in with demo user via MSW and redirects safely", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /Fill Demo User/i }));
    await user.click(screen.getByRole("button", { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(setupModule.mockRouterReplace).toHaveBeenCalledWith("/orders");
    });
    expect(getAccessToken()).toBe("mock_jwt_usr_demo_01");
  });

  it("displays an error alert for invalid credentials", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText(/Email address/i), "wrong@example.com");
    await user.type(screen.getByLabelText(/^Password/i), "WrongPass99!");
    await user.click(screen.getByRole("button", { name: /^Sign In$/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Incorrect email or password/i);
  });

  it("toggles password visibility cleanly", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    const passwordInput = screen.getByLabelText(/^Password/i);
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: /Show password/i }));
    expect(passwordInput).toHaveAttribute("type", "text");
    expect(setupModule.mockRouterReplace).not.toHaveBeenCalled();
  });
});
