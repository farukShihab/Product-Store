"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/schemas";
import AddToCartButton from "./AddToCartButton";

type Variant = { id: string; size: string; color: string; stock: number; price: number };

const SIZES = ["S", "M", "L"] as const;
const COLORS = ["Black", "White", "Blue"] as const;

function buildVariants(p: Product): Variant[] {
  const out: Variant[] = [];
  SIZES.forEach((size, si) =>
    COLORS.forEach((color, ci) => {
      const idx = si * COLORS.length + ci;
      out.push({
        id: `${p.id}-${size}-${color}`,
        size,
        color,
        stock: Math.max(0, p.stock - idx * 3),
        price: +(p.price + si * 2).toFixed(2),
      });
    })
  );
  return out;
}

const optionClass = (active: boolean) =>
  `border rounded px-3 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
    active ? "bg-black text-white" : "bg-white text-black"
  }`;

export default function VariantPicker({ product }: { product: Product }) {
  const variants = useMemo(() => buildVariants(product), [product]);
  const [size, setSize] = useState<string>("M");
  const [color, setColor] = useState<string>("Black");
  const selected = variants.find((v) => v.size === size && v.color === color)!;
  const outOfStock = selected.stock === 0;

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-sm font-medium">Size</legend>
        <div className="mt-1 flex gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === size}
              onClick={() => setSize(s)}
              className={optionClass(s === size)}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium">Color</legend>
        <div className="mt-1 flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === color}
              onClick={() => setColor(c)}
              className={optionClass(c === color)}
            >
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" aria-atomic="true">
        <p className="text-xl font-semibold">${selected.price}</p>
        <p className={`text-sm ${outOfStock ? "text-red-700" : "text-gray-700"}`}>
          {outOfStock ? "Out of stock" : `${selected.stock} in stock`}
        </p>
      </div>

      <AddToCartButton product={product} price={selected.price} disabled={outOfStock} />
    </div>
  );
}