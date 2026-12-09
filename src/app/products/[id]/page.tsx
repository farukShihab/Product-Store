import { cache } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, ApiError } from "@/lib/api";
import VariantPicker from "@/components/VariantPicker";

type Props = { params: Promise<{ id: string }> };

// One fetch per request, shared by generateMetadata and the page
const getProductCached = cache(getProduct);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) return { title: "Product not found" };

  try {
    const product = await getProductCached(num);
    const description = product.description.slice(0, 160);
    return {
      title: product.title,
      description,
      alternates: { canonical: `/products/${product.id}` },
      openGraph: {
        title: product.title,
        description,
        images: [product.thumbnail],
      },
    };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { title: "Product not found" };
    throw e;
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  try {
    const product = await getProductCached(num);

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      description: product.description,
      image: product.images?.length ? product.images : [product.thumbnail],
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: product.price,
        availability:
          product.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
      },
    };

    return (
      <main className="mx-auto max-w-5xl p-6 grid md:grid-cols-2 gap-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Image
          src={product.images[0] ?? product.thumbnail}
          alt={product.title}
          width={600}
          height={600}
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="h-auto w-full rounded"
        />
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