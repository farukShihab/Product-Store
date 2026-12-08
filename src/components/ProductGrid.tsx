import Link from "next/link";
import type { Product } from "@/lib/schemas";

export default function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <Link
            href={`/products/${p.id}`}
            className="block rounded border p-3 transition hover:shadow"
          >
            <img
              src={p.thumbnail}
              alt={p.title}
              className="mb-3 h-40 w-full rounded object-contain"
            />
            <p className="line-clamp-1 font-medium">{p.title}</p>
            <p className="text-sm text-gray-500">{p.category}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-semibold">${p.price}</span>
              <span className="text-sm">★ {p.rating.toFixed(1)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}