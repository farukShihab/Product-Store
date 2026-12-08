import CartView from "@/components/CartView";
import Link from "next/link";
export default function CartPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Cart</h1>
      <CartView />
      <Link href="/checkout">Checkout</Link>
    </main>
  );
}