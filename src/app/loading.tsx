import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen grid place-items-center bg-soft">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-gold" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}
