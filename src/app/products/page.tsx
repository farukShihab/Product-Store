import { getProducts } from "@/lib/api";
import ProductGrid from "@/components/ProductGrid";
import ProductFilters from "@/components/ProductFilters";
import Pagination from "@/components/Pagination";
import { EmptyState } from "@/components/States";
import { Metadata } from "next";

type SP = Promise<{ q?: string; category?: string; sortBy?: string; order?: string; page?: string }>;

export const metadata: Metadata = {
  title: "Products",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const sortBy = ["title", "price", "rating"].includes(sp.sortBy ?? "")
    ? (sp.sortBy as "title" | "price" | "rating") : undefined;
  const order = sp.order === "desc" ? "desc" : "asc";

  const data = await getProducts({ q: sp.q, category: sp.category, sortBy, order, page });

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-6">
      <ProductFilters />
      {data.products.length === 0 ? (
        <EmptyState title="No products found" hint="Try a different search or clear filters." />
      ) : (
        <>
          <ProductGrid products={data.products} />
          <Pagination total={data.total} limit={data.limit} page={page} params={sp} />
        </>
      )}
    </main>
  );
}