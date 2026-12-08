// createOrder.ts
import type { CheckoutValues } from "../schemas/checkoutSchema";
export type CreateOrderInput = { cartId: number; values: CheckoutValues };
export type CreateOrderResponse = { orderNumber: string };

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResponse> {
  // Mock: DummyJSON has no orders endpoint. Replace with your generated client call.
  await new Promise((r) => setTimeout(r, 800));
  return { orderNumber: `ORD-${Date.now()}` };
}