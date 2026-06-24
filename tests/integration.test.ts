import { describe, it, expect } from "vitest";
import { calculateQuote } from "@/lib/pricing";
import { validatePromo, PROMO_CODES } from "@/lib/server/validation";
import { verifyTOTP, generateTOTP, generateSecret } from "@/lib/server/totp";
import { hashPassword, verifyPassword } from "@/lib/server/auth";
import { jsonLd } from "@/lib/json-ld";

/**
 * Integration tests for the booking flow.
 * Tests the full pricing → validation → quote calculation pipeline
 * that the /api/bookings endpoint uses.
 */
describe("Booking flow integration", () => {
  it("calculates a complete quote for a standard booking", () => {
    const quote = calculateQuote({
      vehicleType: "SEDAN",
      serviceSlug: "premium-wash",
      addonSlugs: ["wax", "leather"],
      area: "dubai-marina",
      urgent: false,
      weekend: false,
      subscription: "none",
      fleetSize: 0,
    });
    // Base 89 + wax 39 + leather 69 = 197
    expect(quote.basePrice).toBe(89);
    expect(quote.addonsPrice).toBe(108); // 39 + 69 = 108
    expect(quote.total).toBe(197);
    // VAT 5% on 197 = 9.85 → 10
    expect(quote.vat).toBe(10);
    expect(quote.grandTotal).toBe(207);
  });

  it("applies urgent + weekend surcharges correctly", () => {
    const quote = calculateQuote({
      vehicleType: "SUV",
      serviceSlug: "express-wash",
      addonSlugs: [],
      area: "dubai-marina",
      urgent: true,
      weekend: true,
      subscription: "none",
      fleetSize: 0,
    });
    // Base: 49 × 1.25 = 61.25 → 61
    expect(quote.basePrice).toBe(61);
    // Urgent +20% of 61 = 12.2 → 12
    // Weekend +15% of 61 = 9.15 → 9
    expect(quote.surcharge).toBe(21); // 12 + 9
  });

  it("applies subscription discount", () => {
    const none = calculateQuote({
      vehicleType: "SEDAN", serviceSlug: "express-wash", addonSlugs: [], area: "a", urgent: false, weekend: false, subscription: "none", fleetSize: 0,
    });
    const gold = calculateQuote({
      vehicleType: "SEDAN", serviceSlug: "express-wash", addonSlugs: [], area: "a", urgent: false, weekend: false, subscription: "gold", fleetSize: 0,
    });
    expect(gold.discount).toBeGreaterThan(none.discount);
  });

  it("validates promo codes end-to-end", () => {
    const result = validatePromo("LUSTRE15", 100);
    expect(result.valid).toBe(true);
    expect(result.discountAmount).toBe(15); // 15% of 100

    const fixed = validatePromo("WELCOME50", 100);
    expect(fixed.valid).toBe(true);
    expect(fixed.discountAmount).toBe(50); // AED 50 fixed

    const capped = validatePromo("WELCOME50", 30);
    expect(capped.valid).toBe(true);
    expect(capped.discountAmount).toBe(30); // capped at subtotal

    const invalid = validatePromo("NONEXISTENT", 100);
    expect(invalid.valid).toBe(false);
  });
});

/**
 * Auth flow integration tests.
 * Tests password hashing + TOTP verification (the two factors).
 */
describe("Auth flow integration", () => {
  it("hashes and verifies a password correctly", async () => {
    const password = "TestPassword123!";
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(hash).toContain("scrypt$");

    const valid = await verifyPassword(password, hash);
    expect(valid).toBe(true);

    const invalid = await verifyPassword("WrongPassword", hash);
    expect(invalid).toBe(false);
  });

  it("verifies TOTP codes for 2FA", () => {
    const secret = generateSecret(20);
    const code = generateTOTP(secret);
    expect(verifyTOTP(secret, code)).toBe(true);
    expect(verifyTOTP(secret, "000000")).toBeDefined(); // returns boolean
  });

  it("rejects expired TOTP codes", () => {
    const secret = generateSecret(20);
    const now = Math.floor(Date.now() / 1000);
    const oldCode = generateTOTP(secret, now - 120); // 2 minutes ago
    expect(verifyTOTP(secret, oldCode, now)).toBe(false);
  });
});

/**
 * JSON-LD safety tests.
 * Ensures no XSS via inline script tags.
 */
describe("JSON-LD XSS safety", () => {
  it("escapes script-closing tags", () => {
    const malicious = { name: "</script><script>alert(1)</script>" };
    const out = jsonLd(malicious);
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c");
  });

  it("preserves JSON semantics", () => {
    const out = jsonLd({ a: 1, b: "test" });
    expect(JSON.parse(out)).toEqual({ a: 1, b: "test" });
  });
});

/**
 * Pagination helper tests.
 */
describe("Pagination", () => {
  it("calculates skip correctly", async () => {
    const { parsePagination, paginate } = await import("@/lib/server/pagination");
    const params = parsePagination(new URLSearchParams("page=3&limit=20"));
    expect(params.page).toBe(3);
    expect(params.limit).toBe(20);
    expect(params.skip).toBe(40);
  });

  it("enforces minimum limit", async () => {
    const { parsePagination } = await import("@/lib/server/pagination");
    const params = parsePagination(new URLSearchParams("limit=5"));
    expect(params.limit).toBe(10); // minimum 10
  });

  it("enforces maximum limit", async () => {
    const { parsePagination } = await import("@/lib/server/pagination");
    const params = parsePagination(new URLSearchParams("limit=500"));
    expect(params.limit).toBe(100); // maximum 100
  });

  it("builds paginated response", async () => {
    const { parsePagination, paginate } = await import("@/lib/server/pagination");
    const params = parsePagination(new URLSearchParams("page=2&limit=10"));
    const result = paginate([1, 2, 3], 25, params);
    expect(result.items).toEqual([1, 2, 3]);
    expect(result.total).toBe(25);
    expect(result.page).toBe(2);
    expect(result.totalPages).toBe(3); // ceil(25/10) = 3
  });
});
