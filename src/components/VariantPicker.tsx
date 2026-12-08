"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/schemas";
import AddToCartButton from "./AddToCartButton";

type Variant = { id: string; size: string; color: string; stock: number; price: number };

function buildVariants(p: Product): Variant[] {
  const sizes = ["S", "M", "L"];
  const colors = ["Black", "White", "Blue"];
  const out: Variant[] = [];
  sizes.forEach((size, si) =>
    colors.forEach((color, ci) => {
      const idx = si * colors.length + ci;
      out.push({
        id: `${p.id}-${size}-${color}`,
        size, color,
        stock: Math.max(0, p.stock - idx * 3), // some go out of stock
        price: +(p.price + si * 2).toFixed(2),
      });
    })
  );
  return out;
}

export default function VariantPicker({ product }: { product: Product }) {
  const variants = useMemo(() => buildVariants(product), [product]);
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("Black");
  const selected = variants.find((v) => v.size === size && v.color === color)!;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium">Size</p>
        <div className="flex gap-2">
          {["S", "M", "L"].map((s) => (
            <button key={s} onClick={() => setSize(s)}
              className={`border rounded px-3 py-1 ${s === size ? "bg-black text-white" : ""}`}>{s}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium">Color</p>
        <div className="flex gap-2">
          {["Black", "White", "Blue"].map((c) => (
            <button key={c} onClick={() => setColor(c)}
              className={`border rounded px-3 py-1 ${c === color ? "bg-black text-white" : ""}`}>{c}</button>
          ))}
        </div>
      </div>
      <p className="text-xl font-semibold">${selected.price}</p>
      <p className="text-sm">{selected.stock > 0 ? `${selected.stock} in stock` : "Out of stock"}</p>
      <AddToCartButton product={product} price={selected.price} disabled={selected.stock === 0} />
    </div>
  );
}