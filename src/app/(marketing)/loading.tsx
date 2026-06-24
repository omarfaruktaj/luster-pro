import { Spinner } from "@/components/ui/spinner";

/**
 * Loading state for the (marketing) route group.
 * Shows while marketing route segments are loading.
 *
 * @see skills/next-best-practices/file-conventions.md — loading.tsx
 * @see skills/next-best-practices/error-handling.md — Suspense boundary
 */
export default function Loading() {
  return (
    <div className="min-h-screen grid place-items-center bg-background">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Spinner className="size-8 text-gold" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}
