"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, ArrowRight, Droplets, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

function ResetPasswordFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error("Invalid reset link. Please request a new password reset.");
    }
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/password-reset?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      setDone(true);
      toast.success("Password reset successfully!");
      setTimeout(() => router.push("/"), 2500);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center bg-soft p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-background rounded-[2rem] border border-border shadow-premium p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="size-11 rounded-xl bg-gold grid place-items-center">
            <Droplets className="size-5 text-midnight" fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display text-xl font-medium leading-none">Reset password</h1>
            <p className="text-xs text-muted-foreground mt-1">Choose a new password for your Lustre account</p>
          </div>
        </div>

        {done ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="size-12 text-success mx-auto" />
            <p className="font-medium">Your password has been reset.</p>
            <p className="text-sm text-muted-foreground">Redirecting you to the home page…</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="password">New password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="password"
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  autoComplete="new-password"
                  className="bg-soft border-border h-11 pl-11"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="confirm">Confirm password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="confirm"
                  required
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className="bg-soft border-border h-11 pl-11"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading || !token || password.length < 8 || password !== confirm}
              className="w-full rounded-full bg-midnight text-white font-medium h-12 hover:bg-midnight-2 gap-2"
            >
              {loading ? "Resetting…" : <>Reset password <ArrowRight className="size-4" /></>}
            </Button>
            {!token && (
              <p className="text-xs text-destructive text-center">
                Invalid reset link. Please request a new password reset from the sign-in dialog.
              </p>
            )}
          </form>
        )}
      </motion.div>
    </main>
  );
}

export function ResetPasswordForm() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading…</div>}>
      <ResetPasswordFormInner />
    </Suspense>
  );
}
