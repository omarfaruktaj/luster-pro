"use client";

import { Phone, Mail, MapPin, MessageCircle, Clock, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SectionHeader } from "./services";
import { Reveal } from "@/components/premium/reveal";
import { CONTACT } from "@/config/site";

export function Contact() {
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const res = await fetch("/api/leads?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"), email: form.get("email"), phone: form.get("phone"),
          source: "DIRECT", type: "INDIVIDUAL", message: form.get("message"),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error((data as { error?: string }).error || "Something went wrong. Please try WhatsApp instead.");
        return;
      }
      toast.success("Thanks! Our team will reach out within 1 hour.");
      (e.target as HTMLFormElement).reset();
    } catch {
      toast.error("Network error. Please try WhatsApp instead.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="relative py-28 lg:py-40 bg-soft">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Left */}
          <div>
            <SectionHeader
              center={false}
              eyebrow="Get In Touch"
              title="Talk to the Lustre team"
              subtitle="Whether it's a one-off wash, a fleet contract or a partnership — we usually reply within the hour, 7 days a week."
            />

            <Reveal delay={0.1} className="mt-8 space-y-3">
              <ContactRow icon={Phone} label="Call us" value={CONTACT.phoneDisplay} href={`tel:${CONTACT.phone}`} />
              <ContactRow icon={MessageCircle} label="WhatsApp" value={CONTACT.whatsappDisplay} href={CONTACT.whatsappUrl} accent />
              <ContactRow icon={Mail} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
              <ContactRow icon={MapPin} label="HQ" value="Business Bay, Dubai, UAE" />
              <ContactRow icon={Clock} label="Operating hours" value={CONTACT.hours} />
            </Reveal>

            <Reveal delay={0.2} className="mt-6 rounded-[2rem] overflow-hidden h-44 relative section-dark">
              <div className="absolute inset-0 bg-dots opacity-50" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <MapPin className="size-8 text-gold mx-auto mb-2" />
                  <p className="font-display text-lg font-medium">Serving all of Dubai</p>
                  <p className="text-xs text-white/50">16+ areas · 6 live crews</p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right form */}
          <Reveal delay={0.1}>
            <Card className="rounded-[2rem] border-border p-8 shadow-premium">
              <h3 className="font-display text-2xl font-medium mb-1">Request a callback</h3>
              <p className="text-sm text-muted-foreground mb-7">Fill the form and we'll call you back within 60 minutes.</p>
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full name <span className="text-destructive" aria-hidden="true">*</span></Label>
                    <Input id="name" name="name" required placeholder="Ahmed Al Mansoori" autoComplete="name" className="bg-soft border-border h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone <span className="text-destructive" aria-hidden="true">*</span></Label>
                    <Input id="phone" name="phone" required type="tel" placeholder="+971 50 123 4567" autoComplete="tel" className="bg-soft border-border h-11" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" className="bg-soft border-border h-11" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">How can we help?</Label>
                  <Textarea id="message" name="message" rows={4} placeholder="Tell us about your vehicle or fleet needs…" className="bg-soft border-border resize-none" />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-midnight text-white font-medium h-12 hover:bg-midnight-2 gap-2"
                >
                  {loading ? "Sending…" : <>Send request <Send className="size-4" /></>}
                </Button>
                <p className="text-[11px] text-muted-foreground text-center">
                  By submitting you agree to our privacy policy. We never share your data.
                </p>
              </form>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ContactRow({ icon: Icon, label, value, href, accent }: { icon: React.ElementType; label: string; value: string; href?: string; accent?: boolean }) {
  const content = (
    <div className="flex items-center gap-4 bg-card border border-border rounded-2xl p-4 lift hover:border-midnight/30">
      <div className={`size-11 rounded-xl grid place-items-center border ${accent ? "bg-success/10 border-success/20" : "bg-soft border-border"}`}>
        <Icon className={`size-5 ${accent ? "text-success" : "text-gold"}`} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="block">{content}</a>
  ) : content;
}
