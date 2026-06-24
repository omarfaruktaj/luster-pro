"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { X, Mail, Lock, User as UserIcon, Phone, ArrowRight, Droplets, Sparkles, Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/premium/magnetic";

type Mode = "login" | "register";

export function AuthModal() {
  const { loginOpen, setLoginOpen, setUser, refreshUser } = useApp();
  const nav = useNav();
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [totpStep, setTotpStep] = useState(false);
  const [totpCode, setTotpCode] = useState("");

  useEffect(() => {
    if (loginOpen) {
      setForm({ name: "", email: "", phone: "", password: "" });
      setTotpStep(false);
      setTotpCode("");
    }
  }, [loginOpen]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" && totpStep
          ? { ...form, totpCode }
          : form;
      const res = await fetch(`${endpoint}?XTransformPort=3000`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        // If the server says a TOTP code is required, switch to the 2FA step.
        if (data.requiresTwoFactor && !totpStep) {
          setTotpStep(true);
          setLoading(false);
          toast.info("Enter your 6-digit authenticator code.");
          return;
        }
        toast.error(data.error || "Something went wrong");
        return;
      }
      setUser(data.user);
      toast.success(mode === "login" ? `Welcome back, ${data.user.name?.split(" ")[0] || "friend"}!` : "Account created — welcome to Lustre!");
      setLoginOpen(false);
      // navigate to the appropriate portal
      if (data.user.role === "ADMIN") nav.goAdmin();
      else nav.goPortal();
      await refreshUser();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (which: "customer" | "admin") => {
    if (which === "customer") {
      setForm({ name: "", email: "ahmed@example.com", phone: "", password: "password123" });
      setMode("login");
    } else {
      setForm({ name: "", email: "admin@lustre.ae", phone: "", password: "admin123" });
      setMode("login");
    }
  };

  return (
    <Dialog open={loginOpen} onOpenChange={(o) => setLoginOpen(o)}>
      <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 overflow-hidden gap-0 border-border rounded-[2rem]">
        <VisuallyHidden><DialogTitle>Sign in to your account</DialogTitle></VisuallyHidden>
        <div className="flex flex-col">
          {/* Header */}
          <div className="section-dark px-7 pt-7 pb-6 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 size-40 rounded-full bg-gold/10 blur-3xl" />
            <button onClick={() => setLoginOpen(false)} aria-label="Close sign-in dialog" className="absolute top-4 right-4 size-9 rounded-full glass grid place-items-center hover:bg-white/15">
              <X className="size-4 text-white" />
            </button>
            <div className="relative">
              <div className="size-11 rounded-xl bg-gold grid place-items-center mb-4">
                <Droplets className="size-5 text-midnight" fill="currentColor" />
              </div>
              <h2 className="font-display text-2xl font-medium text-white">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
              <p className="text-sm text-white/55 mt-1">
                {mode === "login" ? "Sign in to manage bookings & rewards" : "Join 127,840+ drivers across Dubai"}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-7 pt-5 flex gap-1 p-1 bg-soft mx-7 rounded-full mt-[-16px] relative">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  "flex-1 py-2 rounded-full text-sm font-medium transition-all capitalize",
                  mode === m ? "bg-midnight text-white shadow-premium" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={submit} className="px-7 py-6 space-y-3.5">
            {mode === "register" && (
              <Field icon={UserIcon} label="Full name" required>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ahmed Al Mansoori"
                  autoComplete="name"
                  className="bg-soft border-border h-11 pl-11"
                />
              </Field>
            )}
            <Field icon={Mail} label="Email" required>
              <Input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                autoComplete="email"
                className="bg-soft border-border h-11 pl-11"
              />
            </Field>
            {mode === "register" && (
              <Field icon={Phone} label="Phone (optional)">
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+971 50 123 4567"
                  type="tel"
                  autoComplete="tel"
                  className="bg-soft border-border h-11 pl-11"
                />
              </Field>
            )}
            <Field icon={Lock} label="Password" required>
              <Input
                required
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === "register" ? "Min 6 characters" : "Your password"}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                className="bg-soft border-border h-11 pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </Field>

            {totpStep && mode === "login" && (
              <Field icon={ShieldCheck} label="Two-factor code" required>
                <Input
                  required
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="123456"
                  autoComplete="one-time-code"
                  className="bg-soft border-border h-11 pl-11 tracking-[0.4em] text-center font-mono"
                />
              </Field>
            )}

            <Magnetic strength={0.2}>
              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-midnight text-white font-medium h-12 hover:bg-midnight-2 gap-2 mt-2"
              >
                {loading ? "Please wait…" : (
                  <>
                    {mode === "login" ? "Sign In" : "Create Account"} <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </Magnetic>

            {/* Demo credentials */}
            <div className="pt-4 mt-2 border-t border-border">
              <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mb-2.5">
                <Sparkles className="size-3 text-gold" /> Try a demo account:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("customer")}
                  className="text-left p-2.5 rounded-xl bg-soft border border-border hover:border-midnight/40 transition-colors"
                >
                  <p className="text-xs font-medium flex items-center gap-1"><Check className="size-3 text-gold" /> Customer</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">ahmed@example.com</p>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("admin")}
                  className="text-left p-2.5 rounded-xl bg-soft border border-border hover:border-midnight/40 transition-colors"
                >
                  <p className="text-xs font-medium flex items-center gap-1"><Check className="size-3 text-gold" /> Admin</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">admin@lustre.ae</p>
                </button>
              </div>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ icon: Icon, label, required, children }: { icon: React.ElementType; label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive" aria-hidden="true">*</span>}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        {children}
      </div>
    </div>
  );
}
