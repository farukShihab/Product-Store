import Link from "next/link";

type Props = {
  total: number;
  limit: number;
  page: number;
  params: Record<string, string | undefined>;
};

export default function Pagination({ total, limit, page, params }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  function href(target: number) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v && k !== "page") sp.set(k, v);
    }
    if (target > 1) sp.set("page", String(target));
    const qs = sp.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  if (totalPages <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-4" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className="rounded border px-3 py-1">
          Previous
        </Link>
      ) : (
        <span className="rounded border px-3 py-1 opacity-40">Previous</span>
      )}
      <span className="text-sm">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className="rounded border px-3 py-1">
          Next
        </Link>
      ) : (
        <span className="rounded border px-3 py-1 opacity-40">Next</span>
      )}
    </nav>
  );
}