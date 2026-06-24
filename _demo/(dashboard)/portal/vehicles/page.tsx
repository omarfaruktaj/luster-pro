"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Car, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/lib/client/store";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import type { Vehicle } from "@/lib/types";
import { AddVehicleDialog } from "../_components/add-vehicle-dialog";

export default function VehiclesPage() {
  const { data, loading, error, refetch } = useFetch<{ vehicles: Vehicle[] }>("/api/vehicles?XTransformPort=3000");
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const vehicles = data?.vehicles ?? [];

  const confirmRemove = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/vehicles/${deleteId}?XTransformPort=3000`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.error || "Failed to remove");
      }
      toast.success("Vehicle removed");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to remove");
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setAddOpen(true)} variant="outline" className="rounded-full border-midnight hover:bg-midnight hover:text-white gap-2"><Plus className="size-4" /> Add vehicle</Button>
      </div>
      {loading ? <Loading label="Loading vehicles…" /> : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : vehicles.length === 0 ? (
        <EmptyState title="No vehicles yet" desc="Add your vehicle to book services faster." action={<Button onClick={() => setAddOpen(true)} className="rounded-full bg-midnight text-white">Add vehicle</Button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v) => (
            <Card key={v.id} className="rounded-2xl border-border p-5 lift">
              <div className="flex items-start justify-between">
                <div className="size-12 rounded-xl bg-soft border border-border grid place-items-center"><Car className="size-6 text-gold" /></div>
                <button onClick={() => setDeleteId(v.id)} aria-label="Remove vehicle" className="size-8 rounded-lg hover:bg-destructive/10 grid place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
              <h3 className="font-medium mt-3">{v.make} {v.model}</h3>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                {v.plate && <p>Plate: <span className="text-foreground font-mono">{v.plate}</span></p>}
                {v.color && <p>Color: {v.color}</p>}
                {v.year && <p>Year: {v.year}</p>}
                <Badge variant="outline" className="text-[10px] mt-1">{v.type}</Badge>
              </div>
              <Button onClick={() => useApp.getState().setBookingOpen(true)} size="sm" variant="outline" className="w-full mt-4 rounded-full border-midnight hover:bg-midnight hover:text-white gap-1">Book wash <ArrowRight className="size-3.5" /></Button>
            </Card>
          ))}
        </div>
      )}
      <AddVehicleDialog open={addOpen} onClose={() => setAddOpen(false)} onSaved={() => { setAddOpen(false); refetch(); }} />

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && !deleting && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this vehicle?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the vehicle from your garage. You can add it again later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmRemove();
              }}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive"
            >
              {deleting ? "Removing…" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
