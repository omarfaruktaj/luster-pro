import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const [reviews, totalCount, avgAgg] = await Promise.all([
      db.review.findMany({
        where: { approved: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      db.review.count({ where: { approved: true } }),
      db.review.aggregate({ where: { approved: true }, _avg: { rating: true } }),
    ]);
    return NextResponse.json({
      reviews,
      total: totalCount,
      averageRating: avgAgg._avg.rating ? Number(avgAgg._avg.rating.toFixed(1)) : 0,
    });
  } catch (err) {
    log("error", "Reviews fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

const createSchema = z.object({
  authorName: z.string().min(1).max(100),
  authorRole: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10).max(2000),
  area: z.string().optional(),
});

/** POST /api/reviews — submit a customer review (requires auth, auto-approved for logged-in users). */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

    const review = await db.review.create({
      data: {
        authorName: parsed.data.authorName,
        authorRole: parsed.data.authorRole || null,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        source: "INTERNAL",
        area: parsed.data.area || null,
        approved: true, // Auto-approve for logged-in customers
      },
    });

    await audit({ actorId: session.uid, action: "REVIEW_SUBMITTED", entity: "review", entityId: review.id });
    log("info", "Customer review submitted", { userId: session.uid, reviewId: review.id });

    return NextResponse.json({ ok: true, review }, { status: 201 });
  } catch (err) {
    log("error", "Review creation failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
