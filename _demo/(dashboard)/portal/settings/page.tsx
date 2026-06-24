"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User, Shield, Download, Trash2, Lock, Smartphone, Loader2, X, Pencil,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading } from "@/components/premium/states";
import { toast } from "sonner";
import { ROUTES, CONTACT } from "@/config/site";

interface AccountUser {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  loyaltyPoints: number;
  referralCode: string | null;
  createdAt: string;
}

interface AccountData {
  user: AccountUser | null;
  vehicles: unknown[];
  bookings: unknown[];
  subscriptions: unknown[];
  tickets: unknown[];
  addresses: unknown[];
  exportedAt: string;
}

export default function SettingsPage() {
  const { user, setUser } = useApp();
  const nav = useNav();
  const { data, loading } = useFetch<AccountData>("/api/account/data?XTransformPort=3000");

  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Password change state
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwLoading, setPwLoading] = useState(false);

  // Profile edit state
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileLoading, setProfileLoading] = useState(false);

  // 2FA state
  const [twofaOpen, setTwofaOpen] = useState(false);
  const [twofaCode, setTwofaCode] = useState("");
  const [twofaSecret, setTwofaSecret] = useState("");
  const [twofaUri, setTwofaUri] = useState("");
  const [twofaLoading, setTwofaLoading] = useState(false);
  const [twofaStatus, setTwofaStatus] = useState<{ enabled: boolean; pending: boolean }>({ enabled: false, pending: false });

  const info = data?.user ?? null;

  const memberSince = info?.createdAt
    ? new Date(info.createdAt).toLocaleDateString("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  const openProfileEdit = () => {
    setProfileForm({ name: info?.name ?? user?.name ?? "", phone: info?.phone ?? user?.phone ?? "" });
    setProfileOpen(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await fetch("/api/account/profile?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed");
      setUser(d.user);
      toast.success("Profile updated successfully");
      setProfileOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setProfileLoading(false);
    }
  };

  const downloadData = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/account/data?XTransformPort=3000");
      const text = await res.text();
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
      if (!res.ok) {
        const errMsg =
          (parsed && typeof parsed === "object" && "error" in parsed
            ? String((parsed as { error?: unknown }).error)
            : null) ?? "Failed to export data";
        throw new Error(errMsg);
      }
      const blob = new Blob([JSON.stringify(parsed, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lustre-account-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Your data has been downloaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  const confirmDeleteAccount = async (e: React.MouseEvent) => {
    e.preventDefault(); // keep the dialog open while we run the async delete
    if (deleteConfirm !== "DELETE") {
      toast.error('Please type "DELETE" to confirm');
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete?XTransformPort=3000", {
        method: "DELETE",
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to delete account");
      toast.success("Account deleted — sorry to see you go");
      setUser(null);
      setDeleteOpen(false);
      nav.push(ROUTES.home);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwLoading(true);
    try {
      const res = await fetch("/api/account/password?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed");
      toast.success("Password changed successfully");
      setPwOpen(false);
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to change password");
    } finally {
      setPwLoading(false);
    }
  };

  const enable2FA = async () => {
    setTwofaLoading(true);
    try {
      const res = await fetch("/api/2fa?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enable" }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed");
      setTwofaSecret(d.secret || "");
      setTwofaUri(d.uri || "");
      setTwofaOpen(true);
      toast.info("Scan with your authenticator app, then enter the 6-digit code.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to enable 2FA");
    } finally {
      setTwofaLoading(false);
    }
  };

  const verify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwofaLoading(true);
    try {
      const res = await fetch("/api/2fa?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", code: twofaCode }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed");
      toast.success("2FA enabled successfully!");
      setTwofaOpen(false);
      setTwofaCode("");
      setTwofaSecret("");
      setTwofaUri("");
      setTwofaStatus({ enabled: true, pending: false });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to verify");
    } finally {
      setTwofaLoading(false);
    }
  };

  const disable2FA = async (code: string) => {
    setTwofaLoading(true);
    try {
      const res = await fetch("/api/2fa?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "disable", code }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed");
      toast.success("2FA disabled.");
      setTwofaStatus({ enabled: false, pending: false });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to disable 2FA");
    } finally {
      setTwofaLoading(false);
    }
  };

  if (loading || !user) return <Loading label="Loading account…" />;

  const profile = {
    name: info?.name ?? user.name ?? "—",
    email: info?.email ?? user.email,
    phone: info?.phone ?? user.phone ?? "—",
    role: info?.role ?? user.role,
    loyaltyPoints: info?.loyaltyPoints ?? user.loyaltyPoints ?? 0,
    referralCode: info?.referralCode ?? user.referralCode ?? "—",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Account Information */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <User className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">Account information</h3>
            <p className="text-xs text-muted-foreground">Your profile and loyalty details</p>
          </div>
          <Button variant="outline" size="sm" className="ml-auto rounded-full gap-2 shrink-0" onClick={openProfileEdit}>
            <Pencil className="size-3.5" /> Edit
          </Button>
        </div>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Name</dt>
            <dd className="font-medium mt-0.5">{profile.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Email</dt>
            <dd className="font-medium mt-0.5 break-all">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Phone</dt>
            <dd className="font-medium mt-0.5">{profile.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Role</dt>
            <dd className="mt-0.5">
              <Badge variant="outline" className="text-[10px]">{profile.role}</Badge>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Loyalty points</dt>
            <dd className="font-medium mt-0.5 text-gold">{profile.loyaltyPoints} pts</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Referral code</dt>
            <dd className="font-mono mt-0.5">{profile.referralCode}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Member since</dt>
            <dd className="font-medium mt-0.5">{memberSince}</dd>
          </div>
        </dl>
      </Card>

      {/* GDPR Data Rights */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <Shield className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">GDPR data rights</h3>
            <p className="text-xs text-muted-foreground">Export or delete your personal data</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-soft border border-border">
            <div className="min-w-0">
              <p className="text-sm font-medium">Download my data</p>
              <p className="text-xs text-muted-foreground">
                Get a JSON file with your bookings, vehicles, subscriptions, tickets and addresses.
              </p>
            </div>
            <Button
              onClick={downloadData}
              disabled={exporting}
              className="rounded-full bg-midnight text-white gap-1.5 shrink-0"
            >
              {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              {exporting ? "Preparing…" : "Download"}
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/30">
            <div className="min-w-0">
              <p className="text-sm font-medium text-destructive">Delete my account</p>
              <p className="text-xs text-muted-foreground">
                Permanently erase your account and all linked data. This cannot be undone.
              </p>
            </div>
            <Button
              onClick={() => setDeleteOpen(true)}
              variant="outline"
              className="rounded-full border-destructive/40 text-destructive hover:bg-destructive hover:text-white hover:border-destructive gap-1.5 shrink-0"
            >
              <Trash2 className="size-4" /> Delete account
            </Button>
          </div>
        </div>
      </Card>

      {/* Security */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <Lock className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">Security</h3>
            <p className="text-xs text-muted-foreground">Keep your account secure</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-soft border border-border">
            <div className="flex items-center gap-3 min-w-0">
              <Lock className="size-4 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium">Change password</p>
                <p className="text-xs text-muted-foreground">Update your password regularly</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => setPwOpen(true)}
              className="rounded-full hover:bg-secondary shrink-0"
            >
              Change
            </Button>
          </div>
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-soft border border-border">
            <div className="flex items-center gap-3 min-w-0">
              <Smartphone className="size-4 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium">Enable 2FA</p>
                <p className="text-xs text-muted-foreground">Add an extra layer of security with OTP</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => { setTwofaCode(""); setTwofaOpen(true); }}
              className="rounded-full hover:bg-secondary shrink-0"
            >
              Enable
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          Need help? Email{" "}
          <a href={`mailto:${CONTACT.email}`} className="text-gold hover:underline">
            {CONTACT.email}
          </a>{" "}
          or call {CONTACT.phoneDisplay}.
        </p>
      </Card>

      {/* Delete account confirmation */}
      <AlertDialog
        open={deleteOpen}
        onOpenChange={(o) => {
          if (deleting) return;
          setDeleteOpen(o);
          if (!o) setDeleteConfirm("");
        }}
      >
        <AlertDialogContent className="rounded-2xl border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete your account, bookings, vehicles, subscriptions, tickets, and
              saved addresses. This action <strong>cannot be undone</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="delete-confirm">
              Type <span className="font-mono font-bold text-destructive">DELETE</span> to confirm
            </Label>
            <Input
              id="delete-confirm"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="bg-soft border-border h-11"
              autoComplete="off"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full" disabled={deleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteAccount}
              disabled={deleting || deleteConfirm !== "DELETE"}
              className="rounded-full bg-destructive text-white hover:bg-destructive gap-1.5"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {deleting ? "Deleting…" : "Delete account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit profile dialog */}
      <Dialog open={profileOpen} onOpenChange={(o) => !profileLoading && setProfileOpen(o)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 border-border rounded-[2rem]">
          <DialogTitle className="sr-only">Edit profile</DialogTitle>
          <div className="p-6">
            <h2 className="font-display text-xl font-medium mb-5">Edit profile</h2>
            <form onSubmit={saveProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="prof-name">Full name</Label>
                <Input
                  id="prof-name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Your name"
                  className="h-11"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="prof-phone">Phone (WhatsApp)</Label>
                <Input
                  id="prof-phone"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+971 50 123 4567"
                  className="h-11"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => setProfileOpen(false)} disabled={profileLoading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={profileLoading} className="flex-1 rounded-full bg-midnight text-white hover:bg-midnight-2 gap-2">
                  {profileLoading ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : "Save changes"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change password dialog */}
      <Dialog open={pwOpen} onOpenChange={(o) => !pwLoading && setPwOpen(o)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 border-border rounded-[2rem]">
          <VisuallyHidden><DialogTitle>Change password</DialogTitle></VisuallyHidden>
          <div className="p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-medium">Change password</h3>
              <button onClick={() => setPwOpen(false)} aria-label="Close" className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary"><X className="size-4" /></button>
            </div>
            <form onSubmit={changePassword} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label>Current password</Label>
                <Input type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="bg-soft border-border h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>New password</Label>
                <Input type="password" required value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} placeholder="Min 6 characters" className="bg-soft border-border h-11" />
              </div>
              <Button type="submit" disabled={pwLoading} className="w-full rounded-full bg-midnight text-white h-12 hover:bg-midnight-2">
                {pwLoading ? "Changing…" : "Change password"}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* 2FA dialog */}
      <Dialog open={twofaOpen} onOpenChange={(o) => !twofaLoading && setTwofaOpen(o)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 border-border rounded-[2rem]">
          <VisuallyHidden><DialogTitle>Enable 2FA</DialogTitle></VisuallyHidden>
          <div className="p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-medium">Enable 2FA</h3>
              <button onClick={() => setTwofaOpen(false)} aria-label="Close" className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary"><X className="size-4" /></button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Two-factor authentication adds an extra layer of security. Scan the setup key with your authenticator app (Google Authenticator, Authy, 1Password), then enter the 6-digit code it generates.
              </p>
              {twofaSecret && (
                <div className="p-4 rounded-xl bg-gold/10 border border-gold/20 space-y-2">
                  <p className="text-xs font-medium text-foreground">Manual setup key:</p>
                  <p className="font-mono text-sm text-gold break-all select-all">{twofaSecret}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Or scan this URI with your app: <span className="font-mono break-all">{twofaUri}</span>
                  </p>
                </div>
              )}
              <form onSubmit={verify2FA} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label>Enter the 6-digit code from your app</Label>
                  <Input required value={twofaCode} onChange={(e) => setTwofaCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" inputMode="numeric" maxLength={6} className="bg-soft border-border h-11 font-mono text-center text-lg tracking-[0.4em]" />
                </div>
                <Button type="submit" disabled={twofaLoading || twofaCode.length !== 6} className="w-full rounded-full bg-midnight text-white h-12 hover:bg-midnight-2">
                  {twofaLoading ? "Verifying…" : "Verify and enable"}
                </Button>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
