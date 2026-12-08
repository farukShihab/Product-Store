"use client";
import { Suspense } from "react";
import Link from "next/link";
import { CheckoutForm } from "@/components/CheckoutForm";
import { useCart } from "@/hooks/useCart"; // use YOUR existing cart hook/query

export default function CheckoutPage() {
  const { data: cart, isLoading } = useCart();

  if (isLoading) return <p>Loading...</p>;

  if (!cart || cart.products.length === 0) {
    return (
      <div>
        <p>Your cart is empty.</p>
        <Link href="/cart">Back to cart</Link>
      </div>
    );
  }

  return (
    <main>
      <h1>Checkout</h1>
      <Suspense>
        <CheckoutForm cartId={cart.id} />
      </Suspense>
    </main>
  );
}