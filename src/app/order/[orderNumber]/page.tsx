import { Suspense } from "react";
import Link from "next/link";

type Props = { params: Promise<{ orderNumber: string }> };

async function OrderContent({ params }: Props) {
  const { orderNumber } = await params;

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Thank you for your order!</h1>
      <p>
        Your order number is <strong>{orderNumber}</strong>.
      </p>
      <Link href="/" className="mt-4 inline-block underline">
        Continue shopping
      </Link>
    </>
  );
}

export default function OrderPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Suspense fallback={<p>Loading your order…</p>}>
        <OrderContent params={params} />
      </Suspense>
    </main>
  );
}