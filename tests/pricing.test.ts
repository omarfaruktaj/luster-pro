import { describe, it, expect } from "vitest";
import { calculateQuote, formatAED } from "@/lib/pricing";

/**
 * Pricing engine tests — the most security-critical pure function in the app.
 * The server recomputes the quote on every booking; the client must never
 * be able to set its own price. These tests pin the math so a regression
 * (e.g. dropping VAT or applying the wrong multiplier) is caught immediately.
 */
describe("calculateQuote", () => {
  it("computes a base sedan Express Wash with no add-ons", () => {
    const q = calculateQuote({
      vehicleType: "SEDAN",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // Express Wash base = 49, sedan ×1.0 → 49. No surcharge/discount.
    expect(q.basePrice).toBe(49);
    expect(q.surcharge).toBe(0);
    expect(q.discount).toBe(0);
    expect(q.total).toBe(49);
    // VAT 5% on 49 = 2.45 → 2 (rounded)
    expect(q.vat).toBe(2);
    expect(q.grandTotal).toBe(51);
  });

  it("applies the vehicle multiplier (SUV ×1.25)", () => {
    const q = calculateQuote({
      vehicleType: "SUV",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // 49 × 1.25 = 61.25 → 61 (rounded)
    expect(q.basePrice).toBe(61);
  });

  it("adds the urgent surcharge (20% of base)", () => {
    const q = calculateQuote({
      vehicleType: "SEDAN",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: true,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // base 49, urgent +20% = 9.8 → 10
    expect(q.surcharge).toBe(10);
    expect(q.total).toBe(59);
  });

  it("adds the weekend surcharge (15% of base)", () => {
    const q = calculateQuote({
      vehicleType: "SEDAN",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: false,
      weekend: true,
      subscription: "none",
      fleetSize: 0,
    });
    // base 49, weekend +15% = 7.35 → 7
    expect(q.surcharge).toBe(7);
  });

  it("applies the fleet discount (15%) for 5+ vehicles", () => {
    const q = calculateQuote({
      vehicleType: "FLEET",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 5,
    });
    expect(q.discount).toBeGreaterThan(0);
    expect(q.lines.some((l) => l.type === "discount" && l.label.includes("Fleet"))).toBe(true);
  });

  it("applies the subscription discount", () => {
    const none = calculateQuote({
      vehicleType: "SEDAN", serviceSlug: "express-wash", addonSlugs: [], area: "a", urgent: false, weekend: false, subscription: "none", fleetSize: 0,
    });
    const gold = calculateQuote({
      vehicleType: "SEDAN", serviceSlug: "express-wash", addonSlugs: [], area: "a", urgent: false, weekend: false, subscription: "gold", fleetSize: 0,
    });
    expect(gold.discount).toBeGreaterThan(none.discount);
    expect(gold.total).toBeLessThan(none.total);
  });

  it("never returns a negative total", () => {
    // Even with max discounts the floor is 0.
    const q = calculateQuote({
      vehicleType: "FLEET",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "a",
      urgent: false,
      weekend: false,
      subscription: "platinum",
      fleetSize: 100,
    });
    expect(q.total).toBeGreaterThanOrEqual(0);
    expect(q.grandTotal).toBeGreaterThanOrEqual(0);
  });

  it("sums add-on prices with the vehicle multiplier", () => {
    const q = calculateQuote({
      vehicleType: "LUXURY", // ×1.5
      serviceSlug: "express-wash",
      addonSlugs: ["wax"], // 39 base
      area: "a",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // 39 × 1.5 = 58.5 → Math.round → 59
    expect(q.addonsPrice).toBe(59);
  });

  it("falls back to the default service for unknown slugs", () => {
    const q = calculateQuote({
      vehicleType: "SEDAN",
      serviceSlug: "does-not-exist",
      addonSlugs: [],
      area: "a",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // Should still produce a valid quote (fallback service), not throw.
    expect(q.basePrice).toBeGreaterThan(0);
    expect(q.grandTotal).toBeGreaterThan(0);
  });
});

describe("formatAED", () => {
  it("formats with the AED prefix and locale grouping", () => {
    expect(formatAED(1200)).toBe("AED 1,200");
    expect(formatAED(49)).toBe("AED 49");
  });
});
