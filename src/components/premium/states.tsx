"use client";

import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <Card className="rounded-3xl border-border p-12 grid place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Spinner className="size-6 text-gold" />
        <p className="text-sm">{label}</p>
      </div>
    </Card>
  );
}

export function EmptyState({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <Card className="rounded-3xl border-border p-12 text-center">
      <div className="size-14 rounded-2xl bg-soft border border-border grid place-items-center mx-auto mb-4">
        <span className="text-2xl">✨</span>
      </div>
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">{desc}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="rounded-3xl border-border p-12 text-center">
      <div className="size-14 rounded-2xl bg-destructive/10 border border-destructive/20 grid place-items-center mx-auto mb-4">
        <span className="text-2xl">⚠️</span>
      </div>
      <h3 className="font-display text-lg font-medium">Something went wrong</h3>
      <p className="text-sm text-muted-foreground mt-1.5">{message}</p>
      {onRetry && <button onClick={onRetry} className="mt-4 text-sm text-gold font-medium hover:underline">Try again</button>}
    </Card>
  );
}

/**
 * Reusable fetch-state renderer — handles loading, error, empty, and data states.
 * Usage:
 *   const { data, loading, error, refetch } = useFetch<T>(url);
 *   return (
 *     <FetchState loading={loading} error={error} data={data} onRetry={refetch}
 *       emptyTitle="No items" emptyDesc="Nothing yet">
 *       {(d) => <Content data={d} />}
 *     </FetchState>
 *   );
 */
export function FetchState<T>({
  loading,
  error,
  data,
  onRetry,
  loadingLabel = "Loading…",
  emptyTitle = "No data",
  emptyDesc = "Nothing to show yet.",
  emptyAction,
  children,
}: {
  loading: boolean;
  error: string | null;
  data: T | null;
  onRetry?: () => Promise<void> | void;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyDesc?: string;
  emptyAction?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}) {
  if (loading) return <Loading label={loadingLabel} />;
  if (error) return <ErrorState message={error} onRetry={onRetry ? () => onRetry() : undefined} />;
  if (!data || (Array.isArray(data) && data.length === 0)) {
    return <EmptyState title={emptyTitle} desc={emptyDesc} action={emptyAction} />;
  }
  return <>{children(data)}</>;
}
