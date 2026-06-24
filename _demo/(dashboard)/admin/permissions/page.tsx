"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { KeyRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function PermissionsPage() {
  const { data, loading, error, refetch } = useFetch<{ users: any[] }>("/api/admin/permissions?XTransformPort=3000");
  const [updating, setUpdating] = useState<string | null>(null);
  const users = data?.users ?? [];

  const changeRole = async (userId: string, role: string) => {
    setUpdating(userId);
    try {
      const res = await fetch("/api/admin/permissions?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success("Role updated");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setUpdating(null);
    }
  };

  const roleColor: Record<string, string> = {
    ADMIN: "border-gold/40 text-gold",
    FLEET_MANAGER: "border-info/40 text-info",
    CUSTOMER: "border-muted-foreground/40 text-muted-foreground",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card className="rounded-2xl border-border p-5">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="size-5 text-gold" />
          <h3 className="font-medium">Permission management</h3>
        </div>
        <p className="text-sm text-muted-foreground">Manage admin and fleet-manager roles. All changes are audit-logged.</p>
      </Card>

      {loading ? (
        <Loading label="Loading users…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : users.length === 0 ? (
        <EmptyState title="No admin users" desc="Promote a customer to admin or fleet manager." />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Current role</th>
                  <th className="pb-3 font-medium">Change role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/40 hover:bg-secondary">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-full bg-midnight text-gold grid place-items-center text-xs font-medium shrink-0">{(u.name || u.email).charAt(0).toUpperCase()}</div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      <div>{u.email}</div>
                      <div className="text-xs">{u.phone || "—"}</div>
                    </td>
                    <td className="py-3">
                      <Badge variant="outline" className={cn("text-[10px]", roleColor[u.role])}>{u.role.replace("_", " ")}</Badge>
                    </td>
                    <td className="py-3">
                      <Select disabled={updating === u.id} value={u.role} onValueChange={(v) => changeRole(u.id, v)}>
                        <SelectTrigger className="w-[160px] h-8 text-xs border-border"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CUSTOMER">Customer</SelectItem>
                          <SelectItem value="FLEET_MANAGER">Fleet Manager</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </motion.div>
  );
}
