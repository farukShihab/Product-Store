import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import VariantPicker from "./VariantPicker";
import type { Product } from "@/lib/schemas";

vi.mock("./AddToCartButton", () => ({
  default: ({ disabled, price }: { disabled: boolean; price: number }) => (
    <button disabled={disabled}>Add to cart ${price}</button>
  ),
}));

const product = { id: 1, title: "Tee", price: 10, stock: 20 } as unknown as Product;

describe("VariantPicker", () => {
  it("starts with M / Black selected", () => {
    render(<VariantPicker product={product} />);
    expect(screen.getByRole("button", { name: "M" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Black" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("$12")).toBeInTheDocument();
    expect(screen.getByText("11 in stock")).toBeInTheDocument();
  });

  it("updates price and stock when the size changes", async () => {
    const user = userEvent.setup();
    render(<VariantPicker product={product} />);

    await user.click(screen.getByRole("button", { name: "L" }));

    expect(screen.getByRole("button", { name: "L" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "M" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("$14")).toBeInTheDocument();
    expect(screen.getByText("2 in stock")).toBeInTheDocument();
  });

  it("shows out of stock and disables add to cart", async () => {
    const user = userEvent.setup();
    render(<VariantPicker product={product} />);

    await user.click(screen.getByRole("button", { name: "L" }));
    await user.click(screen.getByRole("button", { name: "Blue" }));

    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
  });
});