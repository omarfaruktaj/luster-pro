"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <Card className="rounded-2xl border-border p-5">
      <div
        className={cn(
          "size-10 rounded-xl grid place-items-center",
          accent ? "bg-gold/15 border border-gold/20" : "bg-soft border border-border",
        )}
      >
        <Icon className={cn("size-5", accent ? "text-gold" : "text-midnight")} />
      </div>
      <p className="font-display text-2xl font-medium mt-3">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xs text-gold mt-1">{sub}</p>
    </Card>
  );
}
