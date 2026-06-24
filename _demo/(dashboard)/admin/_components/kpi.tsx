"use client";

import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Kpi({
  icon: Icon,
  label,
  value,
  delta,
  up = true,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  delta?: string;
  up?: boolean;
}) {
  return (
    <Card className="rounded-2xl border-border p-5">
      <div className="flex items-center justify-between">
        <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
          <Icon className="size-5 text-gold" />
        </div>
        {delta && (
          <span
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              up ? "bg-success/10 text-success" : "bg-destructive/20 text-destructive",
            )}
          >
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {delta}
          </span>
        )}
      </div>
      <p className="font-display text-2xl font-medium mt-3">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </Card>
  );
}
