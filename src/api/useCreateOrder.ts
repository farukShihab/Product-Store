// useCreateOrder.ts
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createOrder } from "./createOrder";

export function useCreateOrder() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    // We send only the cart id and the user's choices, never prices or totals:
    // anything the client sends can be tampered with, so the server must compute
    // totals and snapshot prices itself.
    mutationFn: createOrder,
    onSuccess: ({ orderNumber }) => {
      qc.removeQueries({ queryKey: ["cart"] }); // use your actual cart query key
      router.replace(`/order/${orderNumber}`);  // replace + GET page = Back/refresh can't resubmit
    },
  });
}