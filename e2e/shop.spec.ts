import { test, expect } from "@playwright/test";

test("browse, open a product, choose a variant, add to cart", async ({ page }) => {
  // browse
  await page.goto("/products");
  await expect(page.getByRole("main")).toBeVisible();

  // open the first product
  await page.locator('a[href^="/products/"]').first().click();
  await expect(page).toHaveURL(/\/products\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // choose a variant
  await page.getByRole("button", { name: "L", exact: true }).click();
  await expect(page.getByRole("button", { name: "L", exact: true })).toHaveAttribute("aria-pressed", "true");

  // add to cart
  await page.getByRole("button", { name: /add to cart/i }).click();

  // cart
  await page.goto("/cart");
  const increase = page.getByRole("button", { name: /increase quantity of/i }).first();
  await expect(increase).toBeVisible();

  // optimistic update
  const qty = page.getByLabel(/^Quantity: \d+$/).first();
  const before = Number((await qty.getAttribute("aria-label"))!.replace(/\D/g, ""));
  await increase.click();
  await expect(qty).toHaveAttribute("aria-label", `Quantity: ${before + 1}`);
});