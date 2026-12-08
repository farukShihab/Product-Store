"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCart, updateCartQuantity } from "@/lib/api";
import type { Cart } from "@/lib/schemas";
import { EmptyState, ErrorState } from "./States";

const CART_ID = 1;
const cartKey = ["cart", CART_ID] as const;

export default function CartView() {
  const qc = useQueryClient();
  const { data: cart, isPending, isError, error, refetch } = useQuery({
    queryKey: cartKey,
    queryFn: () => getCart(CART_ID),
    staleTime: Infinity, // DummyJSON doesn't persist writes; don't refetch over our changes
  });

  const mutation = useMutation({
    mutationFn: (vars: { productId: number; quantity: number }) => {
      const current = qc.getQueryData<Cart>(cartKey)!;
      const products = current.products
        .map((p) => ({ id: p.id, quantity: p.id === vars.productId ? vars.quantity : p.quantity }))
        .filter((p) => p.quantity > 0);
      return updateCartQuantity(CART_ID, products);
    },
    onMutate: async ({ productId, quantity }) => {
      await qc.cancelQueries({ queryKey: cartKey });
      const previous = qc.getQueryData<Cart>(cartKey);
      qc.setQueryData<Cart>(cartKey, (old) => {
        if (!old) return old;
        const products = old.products
          .map((p) =>
            p.id === productId
              ? { ...p, quantity, total: +(p.price * quantity).toFixed(2) }
              : p)
          .filter((p) => p.quantity > 0);
        return {
          ...old,
          products,
          totalProducts: products.length,
          totalQuantity: products.reduce((s, p) => s + p.quantity, 0),
          total: +products.reduce((s, p) => s + p.total, 0).toFixed(2),
        };
      });
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(cartKey, ctx.previous); // rollback
    },
    onSuccess: (serverCart) => {
      qc.setQueryData(cartKey, serverCart); // reconcile with server response
    },
  });

  if (isPending) return <p>Loading cart…</p>;
  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (cart.products.length === 0) return <EmptyState title="Your cart is empty" hint="Browse products to add some." />;

  return (
    <div className="space-y-4">
      {mutation.isError && (
        <p className="rounded bg-red-100 p-2 text-sm text-red-700">
          Couldn't update the cart. Your change was reverted.
        </p>
      )}
      <ul className="divide-y">
        {cart.products.map((p) => (
          <li key={p.id} className="flex items-center gap-4 py-3">
            <img src={p.thumbnail} alt="" className="h-16 w-16 rounded object-cover" />
            <div className="flex-1">
              <p className="font-medium">{p.title}</p>
              <p className="text-sm text-gray-500">${p.price}</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="border rounded px-2"
                onClick={() => mutation.mutate({ productId: p.id, quantity: p.quantity - 1 })}>−</button>
              <span>{p.quantity}</span>
              <button className="border rounded px-2"
                onClick={() => mutation.mutate({ productId: p.id, quantity: p.quantity + 1 })}>+</button>
            </div>
            <p className="w-20 text-right">${p.total}</p>
          </li>
        ))}
      </ul>
      <p className="text-right text-lg font-semibold">Total: ${cart.total}</p>
    </div>
  );
}