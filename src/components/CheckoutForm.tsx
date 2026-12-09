"use client";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { checkoutSchema, type CheckoutValues } from "../schemas/checkoutSchema";
import { useCreateOrder } from "../api/useCreateOrder";
import { useEffect, useRef } from "react";
import { StepContact } from "./StepContact";
import { StepDelivery } from "./StepDelivery";
import { StepReview } from "./StepReview";

const emptyAddress = { fullName: "", addressLine1: "", addressLine2: "", city: "", postalCode: "", country: "" };
const STEP_FIELDS = {
  1: ["email", "phone", "shipping"],
  2: ["deliveryMethod", "billingSameAsShipping", "billingAddress"],
} as const;


export function CheckoutForm({ cartId }: { cartId: number }) {
  const submittedRef = useRef(false);
  const router = useRouter();
  const params = useSearchParams();
  const step = Math.min(3, Math.max(1, Number(params.get("step")) || 1));
  const { mutate, isPending } = useCreateOrder();

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched", // first error on blur, then live re-validation; no nagging on untouched fields
    defaultValues: {
      email: "", phone: "", shipping: emptyAddress, deliveryMethod: "standard",
      billingSameAsShipping: true, billingAddress: emptyAddress, acceptTerms: false,
    },
  });

  // Steps live in the URL so the browser Back button works. Trade-off: a refresh loses
  // in-memory values, so deep-linking to step 2/3 with an empty form bounces to step 1.

  const goTo = (s: number) => router.push(`/checkout?step=${s}`);

  const next = async () => {
    if (step === 3) return;
    const ok = await form.trigger([...STEP_FIELDS[step as 1 | 2]], { shouldFocus: true });
    if (ok) goTo(step + 1);
  };

  const submit = form.handleSubmit((values) => {
  if (isPending) return;
  mutate({ cartId, values }, {
    onSuccess: () => {
      submittedRef.current = true; // must come before reset()
      form.reset();
    },
  });
});

  useEffect(() => {
  if (submittedRef.current) return; // don't bounce to step 1 after a successful order
  if (step > 1 && !form.getValues("email")) router.replace("/checkout?step=1");
}, [step, form, router]);

  return (
    <FormProvider {...form}>
      {/* Enter on steps 1–2 must act as "Next", not submit the order */}
      <form
        className="checkout-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          step < 3 ? next() : submit();
        }}
      >
        {step === 1 && <StepContact />}
        {step === 2 && <StepDelivery />}
        {step === 3 && <StepReview onEdit={goTo} />}
        {step > 1 && <button type="button" onClick={() => router.back()}>Back</button>}
        {step < 3 ? (
          <button type="button" onClick={next}>Next</button>
        ) : (
          <button type="submit" disabled={isPending}>{isPending ? "Placing order..." : "Place order"}</button>
        )}
      </form>
    </FormProvider>
  );
}