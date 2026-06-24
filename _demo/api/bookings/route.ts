import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { notifyBookingConfirmed } from "@/lib/server/notifications";
import { calculateQuote } from "@/lib/pricing";
import { createBookingSchema } from "@/lib/server/validation";
import { createPaymentIntent } from "@/lib/server/payment";
import { z } from "zod";


function genRef() {
  return "LST-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function POST(req: NextRequest) {
  try {
    const parsed = createBookingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;

    // Double-booking / conflict detection: max 3 concurrent bookings per area+time window
    const scheduled = new Date(body.scheduledAt);
    if (isNaN(scheduled.getTime())) {
      return NextResponse.json({ error: "Invalid scheduled date" }, { status: 400 });
    }
    const windowStart = new Date(scheduled.getTime() - 30 * 60 * 1000);
    const windowEnd = new Date(scheduled.getTime() + 30 * 60 * 1000);
    const conflicts = await db.booking.count({
      where: {
        area: body.area || "unknown",
        scheduledAt: { gte: windowStart, lte: windowEnd },
        status: { in: ["CONFIRMED", "IN_PROGRESS"] },
      },
    });
    if (conflicts >= 3) {
      return NextResponse.json({ error: "That time slot is fully booked. Please pick another time." }, { status: 409 });
    }

    const session = await getSession();
    let userId = session?.uid;

    if (!userId) {
      let user = await db.user.findFirst({ where: { phone: body.phone }, select: { id: true, status: true } });
      // Block suspended/banned users from creating bookings via the guest path
      if (user && (user.status === "SUSPENDED" || user.status === "BANNED")) {
        return NextResponse.json({ error: "This account has been suspended. Please contact support." }, { status: 403 });
      }
      if (!user) {
        user = await db.user.create({
          data: {
            email: body.email || `${body.phone.replace(/[^a-z0-9]/gi, "")}@guest.lustre.ae`,
            name: body.name,
            phone: body.phone,
            role: "CUSTOMER",
            referralCode: "LST" + Math.random().toString(36).slice(2, 7).toUpperCase(),
          },
        });
      }
      userId = user.id;
    } else {
      await db.user.update({ where: { id: userId }, data: { name: body.name || undefined, phone: body.phone || undefined } }).catch((e) => log("warn", "Booking: user profile sync failed", { userId, error: String(e) }));
    }

    // Server-side price calculation — NEVER trust client-supplied pricing.
    const isWeekend = [5, 6].includes(scheduled.getDay()); // Fri=5, Sat=6 in Dubai
    const quote = calculateQuote({
      vehicleType: body.vehicleType,
      serviceSlug: body.serviceSlug,
      addonSlugs: body.addons,
      area: body.area || "",
      urgent: body.urgent,
      weekend: isWeekend,
      subscription: "none",
      fleetSize: body.vehicleType === "FLEET" ? 5 : 0,
    });

    let total = quote.total;
    let discount = quote.discount;

    // Server-side promo re-validation from the DB PromoCode table.
    // The client may show a preview via /api/promo, but the final discount
    // is computed here to prevent tampering.
    if (body.promoCode) {
      const promo = await db.promoCode.findUnique({
        where: { code: body.promoCode.toUpperCase() },
      });
      if (promo && promo.active && (!promo.expiresAt || promo.expiresAt > new Date()) && promo.uses < promo.maxUses) {
        const promoDiscount = promo.type === "percent"
          ? Math.round(total * (promo.value / 100))
          : Math.min(promo.value, total);
        discount += promoDiscount;
        total = Math.max(0, total - promoDiscount);
        // Increment usage count
        await db.promoCode.update({
          where: { id: promo.id },
          data: { uses: { increment: 1 } },
        }).catch((e) => log("warn", "Booking: promo use increment failed", { code: body.promoCode, error: String(e) }));
      }
    }

    // Apply loyalty credit (if the user has any). Only for logged-in users.
    let loyaltyCreditUsed = 0;
    if (session && total > 0) {
      const user = await db.user.findUnique({ where: { id: userId }, select: { loyaltyCreditAED: true } });
      if (user && user.loyaltyCreditAED > 0) {
        loyaltyCreditUsed = Math.min(user.loyaltyCreditAED, total);
        total = Math.max(0, total - loyaltyCreditUsed);
      }
    }

    const vat = Math.round(total * 0.05); // UAE VAT 5%
    const grandTotal = total + vat;

    const requiresOnlinePayment = ["CARD", "APPLE", "GOOGLE"].includes(body.paymentMethod);

    // Atomic transaction: booking + loyalty credit deduction + lead creation +
    // loyalty points award. If any step fails, the entire operation rolls back.
    const booking = await db.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          reference: genRef(),
          customerId: userId,
          vehicleId: body.vehicleId || null,
          vehicleType: body.vehicleType,
          serviceName: body.serviceSlug,
          addonsJson: JSON.stringify(body.addons),
          location: body.address || body.area || "",
          area: body.area,
          scheduledAt: scheduled,
          status: requiresOnlinePayment ? "PENDING" : "CONFIRMED",
          paymentMethod: body.paymentMethod,
          paymentStatus: "PENDING",
          basePrice: quote.basePrice,
          addonsPrice: quote.addonsPrice,
          surcharge: quote.surcharge,
          discount,
          total: grandTotal,
          source: "WEBSITE",
          notes: [body.urgent ? "Urgent / same-day" : null, body.instructions || null].filter(Boolean).join(" | ") || null,
        },
      });

      // Deduct loyalty credit atomically (only if used).
      if (loyaltyCreditUsed > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { loyaltyCreditAED: { decrement: loyaltyCreditUsed } },
        });
      }

      // Create lead (non-critical — don't fail the booking if this fails).
      try {
        await tx.lead.create({
          data: {
            name: body.name,
            email: body.email || null,
            phone: body.phone,
            source: "DIRECT",
            type: body.vehicleType === "FLEET" ? "FLEET" : "INDIVIDUAL",
            interest: body.serviceSlug,
            score: 80,
            status: "WON",
            customerId: userId,
          },
        });
      } catch (e) {
        log("warn", "Booking: lead creation failed (non-critical)", { userId, error: String(e) });
      }

      // Award loyalty points.
      await tx.user.update({
        where: { id: userId },
        data: { loyaltyPoints: { increment: 50 } },
      });

      // Create recurring bookings if requested (4 future occurrences).
      if (body.recurring && body.recurring !== "none") {
        const intervalDays = body.recurring === "weekly" ? 7 : body.recurring === "biweekly" ? 14 : 30;
        for (let i = 1; i <= 4; i++) {
          const nextDate = new Date(scheduled);
          nextDate.setDate(nextDate.getDate() + intervalDays * i);
          await tx.booking.create({
            data: {
              reference: genRef(),
              customerId: userId,
              vehicleId: body.vehicleId || null,
              vehicleType: body.vehicleType,
              serviceName: body.serviceSlug,
              addonsJson: JSON.stringify(body.addons),
              location: body.address || body.area || "",
              area: body.area,
              scheduledAt: nextDate,
              status: "CONFIRMED",
              paymentMethod: "CASH", // Recurring bookings default to cash payment
              paymentStatus: "PENDING",
              basePrice: quote.basePrice,
              addonsPrice: quote.addonsPrice,
              surcharge: quote.surcharge,
              discount,
              total: grandTotal,
              source: "WEBSITE",
              recurring: body.recurring,
              notes: `Recurring (${body.recurring}) — occurrence ${i + 1} of 5`,
            },
          });
        }
      }

      return created;
    });

    await audit({ actorId: userId, action: "BOOKING_CREATED", entity: "booking", entityId: booking.id, metadata: { reference: booking.reference, total: grandTotal, service: body.serviceSlug, promoCode: body.promoCode || null, loyaltyCreditUsed } });
    log("info", "Booking created", { reference: booking.reference, userId, paymentMethod: body.paymentMethod });

    // Fire-and-forget: multi-channel confirmation notification (email + SMS + WhatsApp)
    notifyBookingConfirmed({
      name: body.name,
      phone: body.phone,
      email: body.email || undefined,
      service: body.serviceSlug,
      date: scheduled.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Dubai" }),
      time: scheduled.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" }),
      location: body.address || body.area || "Dubai",
      reference: booking.reference,
      total: String(grandTotal),
    }).catch((e) => log("warn", "Booking: confirmation notification failed", { reference: booking.reference, error: String(e) }));

    // For online payment methods, create a Stripe PaymentIntent and return it
    // so the client can confirm payment. The booking stays PENDING until the
    // webhook marks it PAID.
    if (requiresOnlinePayment) {
      const intent = await createPaymentIntent(grandTotal, booking.reference);
      // Persist the intent id for the refund flow.
      if (intent.id && intent.id.startsWith("pi_")) {
        await db.booking.update({ where: { id: booking.id }, data: { paymentIntentId: intent.id } })
          .catch((e) => log("warn", "Booking: paymentIntentId persist failed", { reference: booking.reference, error: String(e) }));
      }
      return NextResponse.json({
        ok: true,
        reference: booking.reference,
        id: booking.id,
        requiresPayment: true,
        clientSecret: intent.clientSecret,
        amount: grandTotal,
      });
    }

    return NextResponse.json({ ok: true, reference: booking.reference, id: booking.id });
  } catch (err) {
    log("error", "Booking create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ bookings: [] });
    const bookings = await db.booking.findMany({
      where: { customerId: session.uid },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ bookings });
  } catch (err) {
    log("error", "Booking list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}
