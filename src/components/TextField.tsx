"use client";
import { useFormContext, type Path } from "react-hook-form";
import type { CheckoutValues } from "../schemas/checkoutSchema";

type Props = { name: Path<CheckoutValues>; label: string } &
  Pick<React.InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "autoComplete">;

export function TextField({ name, label, ...inputProps }: Props) {
  const { register, getFieldState, formState } = useFormContext<CheckoutValues>();
  const { error } = getFieldState(name, formState);
  const id = `field-${name}`;
  const errId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...inputProps} {...register(name)}
        aria-invalid={!!error} aria-describedby={error ? errId : undefined} />
      {error && <p id={errId} role="alert">⚠ {error.message}</p>}
    </div>
  );
}