import CartView from "@/components/CartView";
export default function CartPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Cart</h1>
      <CartView />
    </main>
  );
}