import { z } from "zod";

const required = (msg: string, max = 100) =>
  z.string().trim().min(1, msg).max(max, `Must be ${max} characters or fewer`);

export const addressSchema = z.object({
  fullName: required("Enter your full name"),
  addressLine1: required("Enter your street address"),
  addressLine2: z.string().trim().max(100, "Must be 100 characters or fewer"), // optional: "" is allowed
  city: required("Enter your city"),
  postalCode: z.string().trim().min(1, "Enter your postal code")
    .regex(/^\d{4,10}$/, "Postal code must be 4–10 digits"),
  country: required("Select your country"),
});

// Loose shape: only checks "these are strings". The real rules run in superRefine
// when billingSameAsShipping is false.
const billingBaseSchema = z.object({
  fullName: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string(),
  city: z.string(),
  postalCode: z.string(),
  country: z.string(),
});

export const checkoutSchema = z
  .object({
    email: z.string().trim().min(1, "Enter your email address").email("Enter a valid email address"),
    // optional string: the input gives "", so "" is valid, anything else must look like a phone number
    phone: z.string().trim().refine((v) => v === "" || /^\+?[\d\s-]{7,15}$/.test(v), "Enter a valid phone number"),
    shipping: addressSchema,
    deliveryMethod: z.enum(["standard", "express"], { message: "Choose a delivery method" }),
    billingSameAsShipping: z.boolean(),
    billingAddress: billingBaseSchema,
    acceptTerms: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.acceptTerms) {
      ctx.addIssue({ code: "custom", path: ["acceptTerms"], message: "You must accept the terms to place your order" });
    }
    if (!data.billingSameAsShipping) {
      const result = addressSchema.safeParse(data.billingAddress);
      if (!result.success) {
        for (const issue of result.error.issues) {
          // error lands on the specific billing field, not the whole form
          ctx.addIssue({ code: "custom", message: issue.message, path: ["billingAddress", ...issue.path] });
        }
      }
    }
  });

export type CheckoutValues = z.infer<typeof checkoutSchema>;