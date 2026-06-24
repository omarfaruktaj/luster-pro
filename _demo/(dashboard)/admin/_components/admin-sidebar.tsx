"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ADMIN_NAV } from "./constants";
import { ROUTES } from "@/config/site";

/**
 * Admin sidebar — file-based navigation using `<Link>` + `usePathname`.
 * Each nav entry is a real Next.js route (`/admin`, `/admin/bookings`, etc.).
 *
 * @see skills/next-best-practices/file-conventions.md — route segments
 * @see skills/next-best-practices/functions.md — usePathname
 */
export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { setUser } = useApp();
  const nav = useNav();

  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout?XTransformPort=3000", { method: "POST" });
      if (!res.ok) throw new Error("Sign out failed");
      setUser(null);
      onNavigate?.();
      nav.goHome();
      toast.success("Signed out");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Sign out failed");
    }
  };

  return (
    <Card className="rounded-3xl border-border p-5 shadow-premium">
      <div className="flex items-center gap-3 pb-5 border-b border-border/60">
        <div className="size-10 rounded-xl bg-midnight grid place-items-center">
          <LayoutDashboard className="size-5 text-gold" />
        </div>
        <div>
          <p className="font-medium text-sm">Admin Console</p>
          <p className="text-xs text-gold">Lustre Ops</p>
        </div>
      </div>
      <nav className="mt-4 flex flex-col gap-1">
        {ADMIN_NAV.map((n) => {
          const href = n.slug ? `${ROUTES.admin}/${n.slug}` : ROUTES.admin;
          const active = pathname === href;
          return (
            <Link
              key={n.slug || "index"}
              href={href}
              onClick={onNavigate}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active ? "bg-midnight text-white" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <n.icon className="size-4" /> {n.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={logout}
        className="w-full mt-4 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors"
      >
        <LogOut className="size-4" /> Sign out
      </button>
    </Card>
  );
}
