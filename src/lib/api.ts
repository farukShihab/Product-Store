import { z } from "zod";
import {
  ProductListSchema, ProductSchema, CartSchema,
  type Cart,
} from "./schemas";

const BASE = "https://dummyjson.com";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ApiError(res.status, `Request failed: ${res.status}`);
  const json = await res.json();
  return schema.parse(json); // throws if API shape changes
}

export type ProductQuery = {
  q?: string;
  category?: string;
  sortBy?: "title" | "price" | "rating";
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
};

export function getProducts(query: ProductQuery) {
  const limit = query.limit ?? 12;
  const skip = ((query.page ?? 1) - 1) * limit;
  const params = new URLSearchParams({ limit: String(limit), skip: String(skip) });
  if (query.sortBy) {
    params.set("sortBy", query.sortBy);
    params.set("order", query.order ?? "asc");
  }
  let path = "/products";
  if (query.q) {
    path = "/products/search";
    params.set("q", query.q);
  } else if (query.category) {
    path = `/products/category/${encodeURIComponent(query.category)}`;
  }
  return request(`${path}?${params}`, ProductListSchema, {
    next: { revalidate: 60 },
  });
}

export function getProduct(id: number) {
  return request(`/products/${id}`, ProductSchema, { next: { revalidate: 60 } });
}

export const CategoryListSchema = z.array(z.string());
export function getCategories() {
  return request("/products/categories", z.array(z.object({ slug: z.string(), name: z.string() })), {
    next: { revalidate: 3600 },
  });
}

// Cart (client side, never cached by Next)
export function getCart(id: number) {
  return request(`/carts/${id}`, CartSchema, { cache: "no-store" });
}

export function updateCartQuantity(
  cartId: number,
  products: { id: number; quantity: number }[]
): Promise<Cart> {
  return request(`/carts/${cartId}`, CartSchema, {
    method: "PUT",
    body: JSON.stringify({ merge: false, products }),
  });
}