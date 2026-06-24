import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";


export async function GET() {
  const start = Date.now();
  try {
    await db.user.count();
    const latency = Date.now() - start;
    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      db: "connected",
      latency_ms: latency,
      uptime: process.uptime ? Math.round(process.uptime()) : null,
      version: process.env.npm_package_version || "1.0.0",
    });
  } catch (err) {
    return NextResponse.json(
      { status: "degraded", error: "Database unreachable", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }
}
