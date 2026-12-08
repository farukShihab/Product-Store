import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckoutForm } from "./CheckoutForm";
import "@testing-library/jest-dom/vitest";

const { mutate, push, replace, state } = vi.hoisted(() => ({
  mutate: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  state: { step: 1 },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(`step=${state.step}`),
}));

vi.mock("../api/useCreateOrder", () => ({
  useCreateOrder: () => ({ mutate, isPending: false }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  state.step = 1;
});

describe("CheckoutForm", () => {
  it("shows validation messages and focuses the first invalid field on an empty step", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm cartId={1} />);

    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(await screen.findByText(/enter your email address/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email$/i)).toHaveFocus();
    expect(push).not.toHaveBeenCalled(); // can't move ahead with errors
  });

  it("calls the mutation with the expected payload on a valid submission", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CheckoutForm cartId={1} />);

    // Step 1
    await user.type(screen.getByLabelText(/^email$/i), "ada@example.com");
    await user.type(screen.getByLabelText(/full name/i), "Ada Lovelace");
    await user.type(screen.getByLabelText(/address line 1/i), "1 Main Road");
    await user.type(screen.getByLabelText(/^city$/i), "Dhaka");
    await user.type(screen.getByLabelText(/postal code/i), "1207");
    await user.type(screen.getByLabelText(/^country$/i), "Bangladesh");
    await user.click(screen.getByRole("button", { name: /next/i }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/checkout?step=2"));

    // Step 2 (defaults are valid: standard delivery, billing same as shipping)
    state.step = 2;
    rerender(<CheckoutForm cartId={1} />);
    await user.click(screen.getByRole("button", { name: /next/i }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/checkout?step=3"));

    // Step 3
    state.step = 3;
    rerender(<CheckoutForm cartId={1} />);
    await user.click(screen.getByLabelText(/accept the terms/i));
    await user.click(screen.getByRole("button", { name: /place order/i }));

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    expect(mutate).toHaveBeenCalledWith(
      {
        cartId: 1,
        values: expect.objectContaining({
          email: "ada@example.com",
          deliveryMethod: "standard",
          billingSameAsShipping: true,
          acceptTerms: true,
          shipping: expect.objectContaining({ city: "Dhaka", postalCode: "1207" }),
        }),
      },
      expect.anything(),
    );
    // no prices or totals are ever sent
    expect(JSON.stringify(mutate.mock.calls[0][0])).not.toMatch(/price|total/i);
  });
});