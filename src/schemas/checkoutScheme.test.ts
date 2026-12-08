// schemas/checkoutSchema.test.ts
import { describe, it, expect } from "vitest";
import { checkoutSchema } from "./checkoutSchema";
const addr = { fullName: "Ada", addressLine1: "1 Rd", addressLine2: "", city: "Dhaka", postalCode: "1207", country: "BD" };
const valid = { email: "a@b.com", phone: "", shipping: addr, deliveryMethod: "standard" as const,
  billingSameAsShipping: true, billingAddress: { ...addr, fullName: "", addressLine1: "", city: "", postalCode: "", country: "" }, acceptTerms: true };

it("accepts valid input", () => expect(checkoutSchema.safeParse(valid).success).toBe(true));
it("rejects bad email", () => {
  const r = checkoutSchema.safeParse({ ...valid, email: "nope" });
  expect(r.success).toBe(false);
});
it("requires billing fields only when not same as shipping", () => {
  const r = checkoutSchema.safeParse({ ...valid, billingSameAsShipping: false });
  expect(r.success).toBe(false);
  if (!r.success) expect(r.error.issues.some((i) => i.path.join(".") === "billingAddress.city")).toBe(true);
});