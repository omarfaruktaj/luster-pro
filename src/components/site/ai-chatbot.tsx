"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Msg { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "How much for an SUV premium wash?",
  "Do you cover Palm Jumeirah?",
  "What's included in the Gold plan?",
  "Book a ceramic coating",
];

export function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Lustre AI — your 24/7 car wash concierge. I can quote prices, check coverage, recommend services or help you book. How can I help?",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    setInput("");
    const next = [...msgs, { role: "user" as const, content }];
    setMsgs(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send the recent conversation history so the LLM has context.
        // Cap at the last 10 messages to keep the payload small.
        body: JSON.stringify({
          message: content,
          history: next.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMsgs((m) => [...m, { role: "assistant", content: data.reply ?? "Sorry, I didn't get that. Please try again." }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "I'm having trouble connecting. Please WhatsApp us at +971 50 000 0000." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: "spring" }}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-20 md:bottom-24 right-4 z-50 size-14 rounded-full bg-midnight shadow-lift grid place-items-center hover:scale-105 transition-transform min-w-[44px] min-h-[44px]"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="size-6 text-white" />
            </motion.div>
          ) : (
            <motion.div key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot className="size-6 text-gold" />
            </motion.div>
          )}
        </AnimatePresence>
        {!open && (
          <span className="absolute -top-1 -right-1 size-4 rounded-full bg-success border-2 border-background pulse-ring" />
        )}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-36 md:bottom-40 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[380px] h-[520px] max-h-[70vh] flex flex-col bg-background rounded-[2rem] overflow-hidden shadow-lift border border-border"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border section-dark">
              <div className="relative">
                <div className="size-10 rounded-full bg-gold grid place-items-center">
                  <Bot className="size-5 text-midnight" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-success border-2 border-midnight" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm flex items-center gap-1.5 text-white">
                  Lustre AI <Sparkles className="size-3.5 text-gold" />
                </p>
                <p className="text-[11px] text-success">● Online · replies instantly</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto nice-scroll p-4 space-y-3 bg-soft">
              {msgs.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-midnight text-white font-medium rounded-br-md"
                        : "bg-card border border-border rounded-bl-md"
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-2 rounded-full bg-gold"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            {msgs.length <= 1 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5 bg-soft">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="px-2.5 py-1.5 rounded-full bg-card border border-border text-[11px] text-muted-foreground hover:text-midnight hover:border-midnight transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border flex gap-2 bg-white">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                placeholder="Ask me anything…"
                aria-label="Type your message"
                className="flex-1 bg-soft border border-border rounded-full px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-midnight"
              />
              <Button
                onClick={() => send(input)}
                disabled={loading || !input.trim()}
                size="icon"
                aria-label="Send message"
                className="bg-midnight text-white hover:bg-midnight-2 size-10 shrink-0 rounded-full"
              >
                <Send className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
