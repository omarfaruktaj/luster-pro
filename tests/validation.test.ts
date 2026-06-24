import { describe, it, expect } from "vitest";
import {
  createBookingSchema,
  updateBookingStatusSchema,
  updateLeadStatusSchema,
  createVehicleSchema,
  addressSchema,
  redeemLoyaltySchema,
  fleetInquirySchema,
  validatePromo,
  PROMO_CODES,
  BOOKING_STATUS,
  LEAD_STATUS,
} from "@/lib/server/validation";

/**
 * Validation schema tests — these guard every API route against invalid
 * or malicious input. A regression that loosens a schema could allow
 * Prisma errors (500 + error-text leak) or worse, data corruption.
 */
describe("createBookingSchema", () => {
  const valid = {
    vehicleType: "SEDAN",
    serviceSlug: "express-wash",
    scheduledAt: "2025-06-19T10:00:00.000Z",
    name: "Ahmed",
    phone: "+971501234567",
  };

  it("accepts a valid booking payload", () => {
    expect(createBookingSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an invalid vehicle type", () => {
    expect(createBookingSchema.safeParse({ ...valid, vehicleType: "BICYCLE" }).success).toBe(false);
  });

  it("rejects an invalid payment method", () => {
    expect(createBookingSchema.safeParse({ ...valid, paymentMethod: "CRYPTO" }).success).toBe(false);
  });

  it("rejects a short name", () => {
    expect(createBookingSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
  });

  it("rejects a short phone", () => {
    expect(createBookingSchema.safeParse({ ...valid, phone: "123" }).success).toBe(false);
  });

  it("accepts an optional promo code", () => {
    expect(createBookingSchema.safeParse({ ...valid, promoCode: "LUSTRE15" }).success).toBe(true);
  });

  it("defaults paymentMethod to CARD and urgent to false", () => {
    const r = createBookingSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.paymentMethod).toBe("CARD");
      expect(r.data.urgent).toBe(false);
    }
  });
});

describe("status enum schemas", () => {
  it("accepts every valid booking status", () => {
    for (const s of BOOKING_STATUS) {
      expect(updateBookingStatusSchema.safeParse({ id: "x", status: s }).success).toBe(true);
    }
  });

  it("rejects an invalid booking status", () => {
    expect(updateBookingStatusSchema.safeParse({ id: "x", status: "ARCHIVED" }).success).toBe(false);
  });

  it("accepts every valid lead status", () => {
    for (const s of LEAD_STATUS) {
      expect(updateLeadStatusSchema.safeParse({ id: "x", status: s }).success).toBe(true);
    }
  });

  it("rejects an invalid lead status", () => {
    expect(updateLeadStatusSchema.safeParse({ id: "x", status: "DELETED" }).success).toBe(false);
  });
});

describe("createVehicleSchema", () => {
  it("accepts a valid vehicle", () => {
    expect(createVehicleSchema.safeParse({ make: "Toyota", model: "Camry", type: "SEDAN" }).success).toBe(true);
  });
  it("rejects an invalid type", () => {
    expect(createVehicleSchema.safeParse({ make: "Toyota", model: "Camry", type: "TRUCK" }).success).toBe(false);
  });
  it("rejects a future year", () => {
    expect(createVehicleSchema.safeParse({ make: "T", model: "C", type: "SEDAN", year: 9999 }).success).toBe(false);
  });
});

describe("addressSchema", () => {
  it("accepts a valid address", () => {
    expect(addressSchema.safeParse({ label: "Home", address: "Marina Gate 2" }).success).toBe(true);
  });
  it("rejects an empty label", () => {
    expect(addressSchema.safeParse({ label: "", address: "x" }).success).toBe(false);
  });
  it("accepts partial for PATCH", () => {
    expect(addressSchema.partial().safeParse({ isDefault: true }).success).toBe(true);
  });
});

describe("redeemLoyaltySchema", () => {
  it("accepts 500 (minimum)", () => {
    expect(redeemLoyaltySchema.safeParse({ points: 500 }).success).toBe(true);
  });
  it("rejects below minimum", () => {
    expect(redeemLoyaltySchema.safeParse({ points: 499 }).success).toBe(false);
  });
  it("rejects non-integer", () => {
    expect(redeemLoyaltySchema.safeParse({ points: 500.5 }).success).toBe(false);
  });
});

describe("fleetInquirySchema", () => {
  it("accepts a valid inquiry", () => {
    expect(fleetInquirySchema.safeParse({
      companyName: "Acme", contactName: "John", contactPhone: "+971501234567", vehicleCount: 10,
    }).success).toBe(true);
  });
  it("rejects zero vehicles", () => {
    expect(fleetInquirySchema.safeParse({
      companyName: "Acme", contactName: "John", contactPhone: "+971501234567", vehicleCount: 0,
    }).success).toBe(false);
  });
});

describe("validatePromo", () => {
  it("validates a known percent promo", () => {
    const r = validatePromo("LUSTRE15", 100);
    expect(r.valid).toBe(true);
    expect(r.discountAmount).toBe(15);
  });
  it("validates a known fixed promo (capped at subtotal)", () => {
    const r = validatePromo("WELCOME50", 30);
    expect(r.valid).toBe(true);
    expect(r.discountAmount).toBe(30); // capped
  });
  it("rejects an unknown code", () => {
    expect(validatePromo("NOPE", 100).valid).toBe(false);
  });
  it("is case-insensitive", () => {
    expect(validatePromo("lustre15", 100).valid).toBe(true);
  });
  it("every PROMO_CODES entry is valid", () => {
    for (const code of Object.keys(PROMO_CODES)) {
      expect(validatePromo(code, 1000).valid).toBe(true);
    }
  });
});
