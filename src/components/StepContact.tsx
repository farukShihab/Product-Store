"use client";
import { TextField } from "./TextField";

export function StepContact() {
  return (
    <fieldset>
      <legend>Contact and shipping</legend>
      <TextField name="email" label="Email" type="email" autoComplete="email" />
      <TextField name="phone" label="Phone (optional)" type="tel" autoComplete="tel" />
      <TextField name="shipping.fullName" label="Full name" autoComplete="name" />
      <TextField name="shipping.addressLine1" label="Address line 1" autoComplete="address-line1" />
      <TextField name="shipping.addressLine2" label="Address line 2 (optional)" autoComplete="address-line2" />
      <TextField name="shipping.city" label="City" autoComplete="address-level2" />
      <TextField name="shipping.postalCode" label="Postal code" inputMode="numeric" autoComplete="postal-code" />
      <TextField name="shipping.country" label="Country" autoComplete="country-name" />
    </fieldset>
  );
}