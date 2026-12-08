// loading.tsx
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-64 animate-pulse rounded bg-gray-200" />
      ))}
    </div>
  );
}