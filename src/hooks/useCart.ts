import { useQuery } from "@tanstack/react-query";

type CartProduct = { id: number; title: string; quantity: number };
type Cart = { id: number; products: CartProduct[] };

export function useCart() {
  return useQuery<Cart>({
    queryKey: ["cart"],        // copy the exact key from CartView
    queryFn: async () => {
      const res = await fetch("https://dummyjson.com/carts/1"); // copy the exact URL/fn from CartView
      if (!res.ok) throw new Error("Failed to load cart");
      return res.json();
    },
  });
}