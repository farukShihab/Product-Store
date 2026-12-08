"use client";
import { useFormContext, type Path } from "react-hook-form";
import type { CheckoutValues } from "../schemas/checkoutSchema";

export function CheckboxField({ name, label }: { name: Path<CheckoutValues>; label: string }) {
  const { register, getFieldState, formState } = useFormContext<CheckoutValues>();
  const { error } = getFieldState(name, formState);
  const id = `field-${name}`;
  const errId = `${id}-error`;
  return (
    <div>
      <input id={id} type="checkbox" {...register(name)}
        aria-invalid={!!error} aria-describedby={error ? errId : undefined} />
      <label htmlFor={id}> {label}</label>
      {error && <p id={errId} role="alert">⚠ {error.message}</p>}
    </div>
  );
}