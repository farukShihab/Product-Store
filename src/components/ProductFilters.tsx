"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");

  function update(changes: Record<string, string | null>) {
    const params = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) params.set(k, v); else params.delete(k);
    }
    params.delete("page"); // reset page on filter change
    router.push(`${pathname}?${params}`);
  }

  // debounce search typing
  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) update({ q: q || null });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-wrap gap-3">
      <input className="border rounded px-3 py-2" placeholder="Search..."
        value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="border rounded px-3 py-2"
        value={`${sp.get("sortBy") ?? ""}:${sp.get("order") ?? ""}`}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split(":");
          update({ sortBy: sortBy || null, order: order || null });
        }}>
        <option value=":">Default</option>
        <option value="price:asc">Price: low to high</option>
        <option value="price:desc">Price: high to low</option>
        <option value="rating:desc">Top rated</option>
        <option value="title:asc">Name A-Z</option>
      </select>
    </div>
  );
}