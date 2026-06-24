"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { VEHICLES } from "@/lib/data";

export function AddVehicleDialog({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({ make: "", model: "", year: "", plate: "", type: "SEDAN", color: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/vehicles?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success("Vehicle added");
      setForm({ make: "", model: "", year: "", plate: "", type: "SEDAN", color: "" });
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 border-border rounded-[2rem]">
        <VisuallyHidden>
          <DialogTitle>Add a vehicle</DialogTitle>
        </VisuallyHidden>
        <div className="p-7">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-xl font-medium">Add a vehicle</h3>
            <button onClick={onClose} className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary">
              <X className="size-4" />
            </button>
          </div>
          <form onSubmit={submit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Make</Label>
                <Input required value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="BMW" className="bg-soft border-border h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>Model</Label>
                <Input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="X5" className="bg-soft border-border h-11" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Year</Label>
                <Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2023" className="bg-soft border-border h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>Plate</Label>
                <Input value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} placeholder="DXB A-12345" className="bg-soft border-border h-11" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="bg-soft border-border h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLES.map((v) => (
                      <SelectItem key={v.type} value={v.type}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Color</Label>
                <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="Alpine White" className="bg-soft border-border h-11" />
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full rounded-full bg-midnight text-white h-12 hover:bg-midnight-2 gap-2">
              {loading ? "Saving…" : <>Add vehicle <CheckCircle2 className="size-4" /></>}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
