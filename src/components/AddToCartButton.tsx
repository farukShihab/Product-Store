"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getCart, updateCartQuantity } from "@/lib/api";
import type { Cart, Product } from "@/lib/schemas";

const CART_ID = 1;
const cartKey = ["cart", CART_ID] as const;

export default function AddToCartButton({
  product,
  price,
  disabled,
}: {
  product: Product;
  price: number; // selected variant price
  disabled?: boolean;
}) {
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
  const current: Cart | undefined =
    qc.getQueryData<Cart>(cartKey) ??
    (await qc.fetchQuery<Cart>({
      queryKey: cartKey,
      queryFn: () => getCart(CART_ID),
      staleTime: Infinity,
      gcTime: Infinity,
    }));

  if (!current) throw new Error("Cart is not available");

  const existing = current.products.find((p) => p.id === product.id);
  const others = current.products
    .filter((p) => p.id !== product.id)
    .map((p) => ({ id: p.id, quantity: p.quantity }));

  return updateCartQuantity(CART_ID, [
    ...others,
    { id: product.id, quantity: (existing?.quantity ?? 0) + 1 },
  ]);
},

    onMutate: async () => {
      await qc.cancelQueries({ queryKey: cartKey });
      const previous = qc.getQueryData<Cart>(cartKey);

      if (previous) {
        qc.setQueryData<Cart>(cartKey, (old) => {
          if (!old) return old;
          const exists = old.products.some((p) => p.id === product.id);
          const products = exists
            ? old.products.map((p) =>
                p.id === product.id
                  ? { ...p, quantity: p.quantity + 1, total: +(p.price * (p.quantity + 1)).toFixed(2) }
                  : p
              )
            : [
                ...old.products,
                {
                  id: product.id,
                  title: product.title,
                  price,
                  quantity: 1,
                  total: price,
                  discountPercentage: product.discountPercentage,
                  discountedTotal: price,
                  thumbnail: product.thumbnail,
                },
              ];
          return {
            ...old,
            products,
            totalProducts: products.length,
            totalQuantity: products.reduce((s, p) => s + p.quantity, 0),
            total: +products.reduce((s, p) => s + p.total, 0).toFixed(2),
          };
        });
      }
      return { previous };
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(cartKey, ctx.previous); // rollback
    },

    onSuccess: (serverCart) => {
      qc.setQueryData(cartKey, serverCart); // reconcile with server response
    },
  });

  return (
    <div className="space-y-2">
      <button
        onClick={() => mutation.mutate()}
        disabled={disabled || mutation.isPending}
        className="rounded bg-black px-5 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {disabled ? "Out of stock" : mutation.isPending ? "Adding…" : "Add to cart"}
      </button>
      {mutation.isSuccess && <p className="text-sm text-green-700">Added to cart.</p>}
      {mutation.isError && (
        <p className="text-sm text-red-600">Couldn't add to cart. Please try again.</p>
      )}
    </div>
  );
}