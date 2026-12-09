import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CartView from "./CartView";
import { getCart, updateCartQuantity } from "@/lib/api";
import type { Cart } from "@/lib/schemas";

vi.mock("@/lib/api", () => ({
  getCart: vi.fn(),
  updateCartQuantity: vi.fn(),
}));

const makeCart = (quantity: number) =>
  ({
    id: 1,
    products: [
      { id: 5, title: "Phone", price: 10, quantity, total: 10 * quantity, thumbnail: "https://cdn.dummyjson.com/x.png" },
    ],
    total: 10 * quantity,
    totalProducts: 1,
    totalQuantity: quantity,
  }) as unknown as Cart;

function renderCart() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <CartView />
    </QueryClientProvider>
  );
}

describe("CartView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCart).mockResolvedValue(makeCart(2));
  });

  it("updates the quantity immediately and announces it", async () => {
    let resolveUpdate!: (c: Cart) => void;
    vi.mocked(updateCartQuantity).mockReturnValue(
      new Promise<Cart>((resolve) => {
        resolveUpdate = resolve;
      })
    );

    const user = userEvent.setup();
    renderCart();

    await screen.findByLabelText("Quantity: 2");
    await user.click(screen.getByRole("button", { name: "Increase quantity of Phone" }));

    // server has NOT answered yet, but the UI already changed
    expect(screen.getByLabelText("Quantity: 3")).toBeInTheDocument();
    expect(screen.getByText("Total: $30")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Quantity of Phone updated to 3");

    await act(async () => resolveUpdate(makeCart(3)));
    expect(screen.getByLabelText("Quantity: 3")).toBeInTheDocument();
  });

  it("rolls back and announces when the update fails", async () => {
    vi.mocked(updateCartQuantity).mockRejectedValue(new Error("Network error"));

    const user = userEvent.setup();
    renderCart();

    await screen.findByLabelText("Quantity: 2");
    await user.click(screen.getByRole("button", { name: "Increase quantity of Phone" }));

    await waitFor(() => expect(screen.getByLabelText("Quantity: 2")).toBeInTheDocument());
    expect(screen.getByText("Total: $20")).toBeInTheDocument();
    expect(screen.getByText(/your change was reverted/i)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Could not update Phone. Quantity restored.");
  });
});