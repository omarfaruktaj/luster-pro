/**
 * Centralized zod validation schemas + domain enums.
 *
 * Single source of truth for status enums so every API route validates
 * against the same allow-list. Prevents Prisma 500s from invalid input
 * and stops error-text leakage to clients.
 */
import { z } from "zod";

/* ----------------------------- Enums ----------------------------- */

export const BOOKING_STATUS = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export const LEAD_STATUS = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "NEGOTIATING",
  "WON",
  "LOST",
] as const;

export const VEHICLE_TYPE = [
  "SEDAN",
  "SUV",
  "LUXURY",
  "SUPERCAR",
  "VAN",
  "FLEET",
] as const;

export const PAYMENT_METHOD = ["CARD", "APPLE", "GOOGLE", "CASH", "BANK"] as const;

export const PAYMENT_STATUS = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;

export const SUBSCRIPTION_PLAN = ["SILVER", "GOLD", "PLATINUM"] as const;

export const TICKET_STATUS = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;

/* ----------------------------- Schemas ----------------------------- */

export const bookingStatusSchema = z.enum(BOOKING_STATUS);
export const leadStatusSchema = z.enum(LEAD_STATUS);
export const vehicleTypeSchema = z.enum(VEHICLE_TYPE);
export const paymentMethodSchema = z.enum(PAYMENT_METHOD);

/** Admin PATCH body for booking status updates. */
export const updateBookingStatusSchema = z.object({
  id: z.string().min(1),
  status: bookingStatusSchema,
});

/** Admin PATCH body for lead status updates. */
export const updateLeadStatusSchema = z.object({
  id: z.string().min(1),
  status: leadStatusSchema,
});

/** Public booking creation. */
export const createBookingSchema = z.object({
  vehicleType: vehicleTypeSchema,
  serviceSlug: z.string().min(1).max(80),
  addons: z.array(z.string().max(80)).max(20).default([]),
  area: z.string().max(120).optional(),
  address: z.string().max(300).optional(),
  scheduledAt: z.string().min(1),
  paymentMethod: paymentMethodSchema.default("CARD"),
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(32),
  email: z.string().email().max(200).optional().or(z.literal("")),
  urgent: z.boolean().default(false),
  instructions: z.string().max(500).optional(),
  recurring: z.enum(["none", "weekly", "biweekly", "monthly"]).default("none"),
  promoCode: z.string().max(40).optional(),
  vehicleId: z.string().min(1).optional(),
});

/** Payment intent creation. Server re-verifies the amount against the booking. */
export const createPaymentSchema = z.object({
  bookingId: z.string().min(1),
});

/** Vehicle create. */
export const createVehicleSchema = z.object({
  make: z.string().min(1).max(80),
  model: z.string().min(1).max(80),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  plate: z.string().max(40).optional(),
  type: vehicleTypeSchema,
  size: z.enum(["STANDARD", "LARGE"]).default("STANDARD"),
  color: z.string().max(40).optional(),
});

/** Address create/update. */
export const addressSchema = z.object({
  label: z.string().min(1).max(80),
  address: z.string().min(1).max(300),
  area: z.string().max(120).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  isDefault: z.boolean().default(false),
});

/** Loyalty redemption. */
export const redeemLoyaltySchema = z.object({
  points: z.number().int().min(500).max(100000),
});

/** Fleet inquiry (public). */
export const fleetInquirySchema = z.object({
  companyName: z.string().min(1).max(120),
  contactName: z.string().min(1).max(120),
  contactPhone: z.string().min(6).max(32),
  contactEmail: z.string().email().max(200).optional().or(z.literal("")),
  vehicleCount: z.number().int().min(1).max(10000),
  serviceFrequency: z.enum(["WEEKLY", "BIWEEKLY", "MONTHLY"]).default("WEEKLY"),
});

/** Password change. */
export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

/** Password reset. */
export const passwordResetSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

/** Refund request. Admin-only in production. */
export const refundSchema = z.object({
  bookingId: z.string().min(1),
  reason: z.string().max(500).optional(),
});

/**
 * Promo code catalogue (single source of truth).
 *
 * Both /api/promo (preview) and /api/bookings (final server-side validation)
 * read from this table so the discount shown to the user always matches the
 * one applied at checkout. Move to a DB model when you need per-code analytics
 * or admin-managed codes.
 */
export interface PromoCode {
  discount: number;
  type: "percent" | "fixed";
  maxUses: number;
  uses: number;
  label: string;
}

export const PROMO_CODES: Record<string, PromoCode> = {
  LUSTRE15: { discount: 15, type: "percent", maxUses: 1000, uses: 0, label: "15% off your first booking" },
  MARINA15: { discount: 15, type: "percent", maxUses: 500, uses: 0, label: "15% off in Dubai Marina" },
  GOLD10: { discount: 10, type: "percent", maxUses: 2000, uses: 0, label: "10% off for Gold members" },
  FLEET20: { discount: 20, type: "percent", maxUses: 100, uses: 0, label: "20% off fleet bookings" },
  WELCOME50: { discount: 50, type: "fixed", maxUses: 500, uses: 0, label: "AED 50 off your first wash" },
  RAMADAN25: { discount: 25, type: "percent", maxUses: 300, uses: 0, label: "Ramadan special — 25% off" },
};

/** Validate a promo code and compute the discount for a given subtotal. */
export function validatePromo(code: string, subtotal: number): { valid: boolean; promo?: PromoCode; discountAmount?: number } {
  const promo = PROMO_CODES[String(code).toUpperCase()];
  if (!promo) return { valid: false };
  if (promo.uses >= promo.maxUses) return { valid: false };
  const discountAmount = promo.type === "percent"
    ? Math.round(subtotal * (promo.discount / 100))
    : Math.min(promo.discount, subtotal);
  return { valid: true, promo, discountAmount };
}
