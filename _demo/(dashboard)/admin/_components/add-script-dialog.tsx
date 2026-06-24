"use client";

import { useState, useEffect } from "react";
import { Terminal, X, CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

/** Preset templates for common injected scripts. */
const SCRIPT_PRESETS: Record<string, { label: string; type: string; position: string; placeholder: string; code: (id: string) => string }> = {
  gtm: {
    label: "Google Tag Manager",
    type: "gtm",
    position: "head",
    placeholder: "GTM-XXXXXXX",
    code: (id) => `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>
<!-- End Google Tag Manager -->`,
  },
  ga4: {
    label: "Google Analytics 4",
    type: "ga4",
    position: "head",
    placeholder: "G-XXXXXXXXXX",
    code: (id) => `<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`,
  },
  "meta-pixel": {
    label: "Meta Pixel",
    type: "meta-pixel",
    position: "head",
    placeholder: "123456789012345",
    code: (id) => `<!-- Meta Pixel Code -->
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1"/></noscript>`,
  },
  "tiktok-pixel": {
    label: "TikTok Pixel",
    type: "tiktok-pixel",
    position: "head",
    placeholder: "XXXXXXXXXXXXXXX",
    code: (id) => `<!-- TikTok Pixel -->
<script>!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${id}');ttq.page();}(window,document,'ttq');</script>`,
  },
  linkedin: {
    label: "LinkedIn Insight",
    type: "linkedin",
    position: "head",
    placeholder: "1234567",
    code: (id) => `<!-- LinkedIn Insight Tag -->
<script>_linkedin_partner_id="${id}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(_linkedin_partner_id);(function(){var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})();</script>
<noscript><img height="1" width="1" style="display:none" alt="" src="https://px.ads.linkedin.com/collect/?pid=${id}&fmt=gif"/></noscript>`,
  },
  clarity: {
    label: "Microsoft Clarity",
    type: "clarity",
    position: "head",
    placeholder: "xxxxxxxxxx",
    code: (id) => `<!-- Microsoft Clarity -->
<script type="text/javascript">(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${id}");</script>`,
  },
  hotjar: {
    label: "Hotjar",
    type: "hotjar",
    position: "head",
    placeholder: "1234567",
    code: (id) => `<!-- Hotjar Tracking Code -->
<script>(function(h,o,t,j,a,r){h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};h._hjSettings={hjid:${id},hjsv:6};a=o.getElementsByTagName('head')[0];r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;a.appendChild(r);})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');</script>`,
  },
  custom: {
    label: "Custom Script",
    type: "custom",
    position: "head",
    placeholder: "",
    code: () => `<script>\n  // Your custom JavaScript here\n</script>`,
  },
};

export function AddScriptDialog({
  open,
  editScript,
  onClose,
  onSaved,
}: {
  open: boolean;
  editScript: any | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [preset, setPreset] = useState<string>(editScript?.type || "gtm");
  const [name, setName] = useState(editScript?.name || "");
  const [scriptId, setScriptId] = useState("");
  const [position, setPosition] = useState(editScript?.position || "head");
  const [code, setCode] = useState(editScript?.code || "");
  const [notes, setNotes] = useState(editScript?.notes || "");
  const [saving, setSaving] = useState(false);

  // When preset changes and it's not custom, generate code from ID
  useEffect(() => {
    if (preset !== "custom" && scriptId && SCRIPT_PRESETS[preset]) {
      setCode(SCRIPT_PRESETS[preset].code(scriptId));
      if (!name) setName(SCRIPT_PRESETS[preset].label);
    }
  }, [preset, scriptId]);

  const save = async () => {
    if (!name || !code) { toast.error("Name and code are required"); return; }
    setSaving(true);
    try {
      const payload = { name, type: preset, position, code, notes };
      const url = editScript
        ? `/api/admin/custom-scripts/${editScript.id}?XTransformPort=3000`
        : "/api/admin/custom-scripts?XTransformPort=3000";
      const res = await fetch(url, { method: editScript ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success(editScript ? "Script updated" : "Script added — now live on site");
      onSaved();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-w-2xl w-[95vw] p-0 border-border rounded-[2rem] max-h-[92vh]">
        <VisuallyHidden><DialogTitle>{editScript ? "Edit script" : "Add a script"}</DialogTitle></VisuallyHidden>
        <div className="flex flex-col max-h-[92vh]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-midnight grid place-items-center"><Terminal className="size-5 text-gold" /></div>
              <h2 className="font-display text-lg font-medium">{editScript ? "Edit script" : "Add a script"}</h2>
            </div>
            <button onClick={onClose} className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary"><X className="size-4" /></button>
          </div>

          <div className="overflow-y-auto nice-scroll px-6 py-5 space-y-4">
            {/* Preset selection */}
            <div>
              <Label className="mb-2 block">Type</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(SCRIPT_PRESETS).map(([key, p]) => (
                  <button
                    key={key}
                    onClick={() => { setPreset(key); if (key !== "custom") { setCode(""); setScriptId(""); } }}
                    className={cn("rounded-xl p-3 text-center border transition-all", preset === key ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40")}
                  >
                    <p className="text-lg">{key === "gtm" ? "🏷️" : key === "ga4" ? "📊" : key === "meta-pixel" ? "📘" : key === "tiktok-pixel" ? "🎵" : key === "linkedin" ? "💼" : key === "clarity" ? "🔍" : key === "hotjar" ? "🔥" : "⚙️"}</p>
                    <p className="text-[10px] font-medium mt-1">{p.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Google Tag Manager" className="bg-soft border-border h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>Position</Label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger className="bg-soft border-border h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="head">Head (recommended)</SelectItem>
                    <SelectItem value="body-start">Body start</SelectItem>
                    <SelectItem value="body-end">Body end</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* ID input for presets (not custom) */}
            {preset !== "custom" && (
              <div className="space-y-1.5">
                <Label>{SCRIPT_PRESETS[preset].label} ID</Label>
                <Input value={scriptId} onChange={(e) => setScriptId(e.target.value)} placeholder={SCRIPT_PRESETS[preset].placeholder} className="bg-soft border-border h-11 font-mono" />
                <p className="text-xs text-muted-foreground">Enter your {SCRIPT_PRESETS[preset].label} ID — the code is auto-generated.</p>
              </div>
            )}

            {/* Code editor */}
            <div className="space-y-1.5">
              <Label>Script code {preset !== "custom" && "(auto-generated, editable)"}</Label>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={preset === "custom" ? 8 : 6}
                className="w-full bg-midnight text-success font-mono text-xs rounded-xl border border-border p-3 resize-none focus:outline-none focus:border-gold nice-scroll"
                placeholder="<script>...</script>"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Notes (optional)</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Added for Q4 campaign tracking" className="bg-soft border-border h-11" />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border flex gap-2">
            <Button variant="ghost" onClick={onClose} className="rounded-full">Cancel</Button>
            <Button onClick={save} disabled={saving} className="ml-auto rounded-full bg-midnight text-white h-11 px-6 gap-2">
              {saving ? "Saving…" : <>{editScript ? "Save changes" : "Add & activate"} <CheckCircle2 className="size-4" /></>}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
