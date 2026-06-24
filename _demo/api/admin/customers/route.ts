import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { parsePagination, paginate } from "@/lib/server/pagination";


export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const page = parsePagination(searchParams);

    const where = q ? {
      OR: [
        { name: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ],
    } : {};

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page.skip,
        take: page.limit,
        select: { id: true, name: true, email: true, phone: true, role: true, status: true, loyaltyPoints: true, referralCode: true, createdAt: true },
      }),
      db.user.count({ where }),
    ]);

    // Single aggregated query for booking counts + total spent (avoids N+1)
    const userIds = users.map((u) => u.id);
    const bookingStats = await db.booking.groupBy({
      by: ["customerId"],
      where: { customerId: { in: userIds }, status: "COMPLETED" },
      _count: { id: true },
      _sum: { total: true },
    });

    const statsMap = new Map(bookingStats.map((s) => [s.customerId, { count: s._count.id, total: s._sum.total ?? 0 }]));
    const enriched = users.map((u) => {
      const stats = statsMap.get(u.id);
      return { ...u, bookingCount: stats?.count ?? 0, totalSpent: stats?.total ?? 0 };
    });

    return NextResponse.json(paginate(enriched, total, page));
  } catch (err) {
    log("error", "Admin customers list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 });
  }
}
