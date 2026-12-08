import { notFound } from "next/navigation";
import { getProduct, ApiError } from "@/lib/api";
import VariantPicker from "@/components/VariantPicker";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  try {
    const product = await getProduct(num);
    return (
      <main className="mx-auto max-w-5xl p-6 grid md:grid-cols-2 gap-8">
        <img src={product.images[0] ?? product.thumbnail} alt={product.title} className="rounded" />
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{product.title}</h1>
          <p className="text-gray-600">{product.description}</p>
          <VariantPicker product={product} />
        </div>
      </main>
    );
  } catch (e) {
  console.error("Product page error:", e);
  if (e instanceof ApiError && e.status === 404) notFound();
  throw e;
}
}