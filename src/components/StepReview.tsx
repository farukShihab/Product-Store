"use client";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutValues } from "../schemas/checkoutSchema";
import { CheckboxField } from "./CheckboxField";

export function StepReview({ onEdit }: { onEdit: (step: number) => void }) {
  const { control } = useFormContext<CheckoutValues>();
  const v = useWatch({ control }) as CheckoutValues; // live values, so edits made in earlier steps show up

  return (
    <>
      <section>
        <h2>Contact and shipping</h2>
        <p>{v.email}{v.phone ? ` · ${v.phone}` : ""}</p>
        <p>
          {v.shipping.fullName}, {v.shipping.addressLine1}
          {v.shipping.addressLine2 ? `, ${v.shipping.addressLine2}` : ""}, {v.shipping.city}{" "}
          {v.shipping.postalCode}, {v.shipping.country}
        </p>
        <button type="button" onClick={() => onEdit(1)}>Edit</button>
      </section>

      <section>
        <h2>Delivery and billing</h2>
        <p>Delivery: {v.deliveryMethod}</p>
        <p>
          Billing:{" "}
          {v.billingSameAsShipping
            ? "Same as shipping"
            : `${v.billingAddress.fullName}, ${v.billingAddress.addressLine1}, ${v.billingAddress.city} ${v.billingAddress.postalCode}, ${v.billingAddress.country}`}
        </p>
        <button type="button" onClick={() => onEdit(2)}>Edit</button>
      </section>

      <fieldset>
        <legend>Payment (demo only, nothing is sent)</legend>
        <label htmlFor="mock-card">Card number</label>
        <input id="mock-card" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" />
        <label htmlFor="mock-exp">Expiry</label>
        <input id="mock-exp" autoComplete="off" placeholder="MM/YY" />
      </fieldset>

      <CheckboxField name="acceptTerms" label="I accept the terms and conditions" />
    </>
  );
}