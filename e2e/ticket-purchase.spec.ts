import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("E-Ticket Purchase & Accessibility Flow", () => {
  test("catalogue and login pages have zero critical/serious axe violations", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Pick your exact numbers/i })).toBeVisible();

    const homeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      homeResults.violations.filter((v) => v.impact === "critical" || v.impact === "serious")
    ).toEqual([]);

    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Sign in to TicketMint/i })).toBeVisible();

    const loginResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      loginResults.violations.filter((v) => v.impact === "critical" || v.impact === "serious")
    ).toEqual([]);
  });

  test("happy path: browse catalogue -> pick draw numbers -> sign in -> checkout -> view order pass", async ({
    page,
  }) => {
    await page.goto("/");

    // Open the Weekend Classic Silver Draw #88 listing
    await page
      .getByRole("link", { name: /Weekend Classic Silver Draw #88/i })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: /Weekend Classic Silver Draw #88/i })
    ).toBeVisible();

    // Select an available number from the virtualized pool
    const firstAvailable = page.getByRole("button", { name: /Number 01, available/i });
    await firstAvailable.click();
    await expect(page.getByRole("button", { name: /Number 01, selected/i })).toBeVisible();

    // Proceed to checkout (redirects to login when unauthenticated)
    await page.getByRole("button", { name: /Proceed to Checkout/i }).click();
    await expect(page).toHaveURL(/\/login\?redirect=%2Fcheckout/);

    // Sign in with demo credentials
    await page.getByRole("button", { name: /Fill Demo User/i }).click();
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await expect(page).toHaveURL(/\/checkout/);

    // Complete checkout form
    await page.getByLabel(/Contact phone number/i).fill("+15550192834");
    await page.getByRole("button", { name: /Use my details for all/i }).click();
    await page.getByRole("button", { name: /Place Order/i }).click();

    // Verify redirect to /orders and open the new order details modal
    await expect(page).toHaveURL(/\/orders\?highlight=/);
    await expect(page.getByText(/Weekend Classic Silver Draw #88/i).first()).toBeVisible();

    await page
      .getByRole("button", { name: /View Order/i })
      .first()
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Order Details/i })).toBeVisible();
  });
});
