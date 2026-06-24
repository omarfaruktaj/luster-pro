import { Spinner } from "@/components/ui/spinner";

/**
 * Loading state for the (dashboard) route group.
 * Shows while portal/admin route segments are loading.
 *
 * @see skills/next-best-practices/file-conventions.md — loading.tsx
 */
export default function Loading() {
  return (
    <div className="min-h-screen pt-24 grid place-items-center bg-soft">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Spinner className="size-8 text-gold" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}
