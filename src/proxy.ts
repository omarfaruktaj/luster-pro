import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy (formerly middleware) — Next.js 16 renamed `middleware.ts` to `proxy.ts`.
 *
 * In-memory rate-limit store (per-instance). For multi-instance deployments,
 * swap with Redis. Limits reset on server restart.
 *
 * @see skills/next-best-practices/file-conventions.md — middleware → proxy (v16)
 */
interface Bucket { count: number; resetAt: number; }
const store = new Map<string, Bucket>();

function rateLimit(ip: string, limit: number, windowMs: number): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const b = store.get(ip);
  if (!b || b.resetAt < now) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, resetAt: now + windowMs };
  }
  if (b.count >= limit) {
    return { ok: false, remaining: 0, resetAt: b.resetAt };
  }
  b.count++;
  return { ok: true, remaining: limit - b.count, resetAt: b.resetAt };
}

const LIMITS: Record<string, { limit: number; windowMs: number }> = {
  "/api/auth/login": { limit: 10, windowMs: 60_000 },       // 10/min
  "/api/auth/register": { limit: 5, windowMs: 60_000 },     // 5/min
  "/api/bookings": { limit: 20, windowMs: 60_000 },         // 20/min
  "/api/leads": { limit: 15, windowMs: 60_000 },            // 15/min
  "/api/chat": { limit: 20, windowMs: 60_000 },             // 20/min
  "/api/support": { limit: 10, windowMs: 60_000 },          // 10/min
  "/api/password-reset": { limit: 5, windowMs: 60_000 },    // 5/min — prevents reset-token spam
  "/api/fleet": { limit: 10, windowMs: 60_000 },            // 10/min — public lead form
  "/api/newsletter": { limit: 5, windowMs: 60_000 },        // 5/min
  "/api/waitlist": { limit: 10, windowMs: 60_000 },         // 10/min
  "/api/payment": { limit: 10, windowMs: 60_000 },          // 10/min
};

// Simple bot heuristics
const BAD_UA = /bot|crawl|spider|scrape|curl|wget|python|httpclient|go-http/i;

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ua = req.headers.get("user-agent") || "";

  // Rate-limit sensitive endpoints
  for (const [prefix, cfg] of Object.entries(LIMITS)) {
    if (pathname.startsWith(prefix)) {
      const res = rateLimit(ip, cfg.limit, cfg.windowMs);
      if (!res.ok) {
        return NextResponse.json(
          { error: "Too many requests. Please slow down." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil((res.resetAt - Date.now()) / 1000)),
              "X-RateLimit-Limit": String(cfg.limit),
              "X-RateLimit-Remaining": "0",
            },
          }
        );
      }
    }
  }

  // Block obvious scrapers from auth endpoints
  if (BAD_UA.test(ua) && (pathname.startsWith("/api/auth") || pathname.startsWith("/api/admin"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const res = NextResponse.next();

  // Add rate-limit headers for visibility
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");

  return res;
}

export const config = {
  matcher: ["/api/:path*"],
};
