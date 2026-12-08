import { z } from "zod";

export const ProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  price: z.number(),
  discountPercentage: z.number().optional().default(0),
  rating: z.number().optional().default(0),
  stock: z.number(),
  brand: z.string().optional(),
  thumbnail: z.string(),
  images: z.array(z.string()),
});
export type Product = z.infer<typeof ProductSchema>;

export const ProductListSchema = z.object({
  products: z.array(ProductSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});
export type ProductList = z.infer<typeof ProductListSchema>;

export const CartProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  quantity: z.number(),
  total: z.number(),
  discountPercentage: z.number().optional().default(0),
  discountedTotal: z.number().optional().default(0),
  thumbnail: z.string(),
});
export type CartProduct = z.infer<typeof CartProductSchema>;

export const CartSchema = z.object({
  id: z.number(),
  products: z.array(CartProductSchema),
  total: z.number(),
  discountedTotal: z.number(),
  userId: z.number(),
  totalProducts: z.number(),
  totalQuantity: z.number(),
});
export type Cart = z.infer<typeof CartSchema>;