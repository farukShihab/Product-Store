"use client";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutValues } from "../schemas/checkoutSchema";
import { TextField } from "./TextField";
import { CheckboxField } from "./CheckboxField";

export function StepDelivery() {
  const { register, control, getFieldState, formState } = useFormContext<CheckoutValues>();
  const same = useWatch({ control, name: "billingSameAsShipping" });
  const { error } = getFieldState("deliveryMethod", formState);

  return (
    <>
      <fieldset aria-describedby={error ? "delivery-error" : undefined}>
        <legend>Delivery method</legend>
        <div>
          <input id="delivery-standard" type="radio" value="standard" {...register("deliveryMethod")} />
          <label htmlFor="delivery-standard"> Standard (3–5 days)</label>
        </div>
        <div>
          <input id="delivery-express" type="radio" value="express" {...register("deliveryMethod")} />
          <label htmlFor="delivery-express"> Express (1–2 days)</label>
        </div>
        {error && <p id="delivery-error" role="alert">⚠ {error.message}</p>}
      </fieldset>

      <fieldset>
        <legend>Billing</legend>
        <CheckboxField name="billingSameAsShipping" label="Billing address is the same as shipping" />
        {!same && (
          <div>
            <TextField name="billingAddress.fullName" label="Billing full name" autoComplete="billing name" />
            <TextField name="billingAddress.addressLine1" label="Billing address line 1" autoComplete="billing address-line1" />
            <TextField name="billingAddress.addressLine2" label="Billing address line 2 (optional)" autoComplete="billing address-line2" />
            <TextField name="billingAddress.city" label="Billing city" autoComplete="billing address-level2" />
            <TextField name="billingAddress.postalCode" label="Billing postal code" inputMode="numeric" autoComplete="billing postal-code" />
            <TextField name="billingAddress.country" label="Billing country" autoComplete="billing country-name" />
          </div>
        )}
      </fieldset>
    </>
  );
}