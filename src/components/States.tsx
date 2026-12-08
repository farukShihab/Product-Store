export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded border border-dashed p-10 text-center">
      <p className="font-medium">{title}</p>
      {hint && <p className="text-sm text-gray-500">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded border border-red-300 bg-red-50 p-6">
      <p className="font-medium text-red-700">Something went wrong</p>
      <p className="text-sm text-red-600">{message}</p>
      {onRetry && <button className="mt-3 rounded border px-3 py-1" onClick={onRetry}>Retry</button>}
    </div>
  );
}