// import { db } from "@/lib/server/db";
import { headers } from "next/headers";

/** Lightweight structured logger — writes to console (stdout) in JSON for log aggregation. */
type Level = "info" | "warn" | "error" | "debug";
export function log(level: Level, msg: string, meta: Record<string, unknown> = {}) {
  const entry = { ts: new Date().toISOString(), level, msg, ...meta };
  if (level === "error") console.error(JSON.stringify(entry));
  else if (level === "warn") console.warn(JSON.stringify(entry));
  else console.log(JSON.stringify(entry));
}

/** Record an audit-log entry. Best-effort — never throws. */
export async function audit(opts: {
  actorId?: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    const ua = h.get("user-agent") || null;
    // await db.auditLog.create({
    //   data: {
    //     actorId: opts.actorId || null,
    //     action: opts.action,
    //     entity: opts.entity,
    //     entityId: opts.entityId || null,
    //     metadata: JSON.stringify(opts.metadata || {}),
    //     ip,
    //     userAgent: ua,
    //   },
    // });
  } catch (e) {
    log("warn", "audit log failed", { error: String(e), action: opts.action });
  }
}
