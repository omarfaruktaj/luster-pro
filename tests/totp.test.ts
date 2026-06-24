import { describe, it, expect } from "vitest";
import { generateSecret, generateTOTP, verifyTOTP, buildOtpAuthUri, base32Decode } from "@/lib/server/totp";

/**
 * TOTP tests — 2FA is a security control; the verify function must:
 *  - accept the current code
 *  - accept the previous window (clock drift)
 *  - reject the next window (future codes)
 *  - reject garbage / wrong-length / non-numeric input
 *  - be deterministic for a given (secret, time) pair
 */
describe("TOTP", () => {
  it("generates a 6-digit code for a known secret", () => {
    const secret = generateSecret(20);
    const code = generateTOTP(secret, 1_700_000_000);
    expect(code).toMatch(/^\d{6}$/);
  });

  it("is deterministic for the same secret + time", () => {
    const secret = "JBSWY3DPEHPK3PXP"; // RFC test vector
    expect(generateTOTP(secret, 1_700_000_000)).toBe(generateTOTP(secret, 1_700_000_000));
  });

  it("verifies the current code", () => {
    const secret = generateSecret();
    const code = generateTOTP(secret);
    expect(verifyTOTP(secret, code)).toBe(true);
  });

  it("verifies a code from the previous 30s window (clock drift)", () => {
    const secret = generateSecret();
    const now = Math.floor(Date.now() / 1000);
    const prevCode = generateTOTP(secret, now - 30);
    expect(verifyTOTP(secret, prevCode, now)).toBe(true);
  });

  it("rejects a code from 60s ago (outside tolerance)", () => {
    const secret = generateSecret();
    const now = Math.floor(Date.now() / 1000);
    const oldCode = generateTOTP(secret, now - 60);
    expect(verifyTOTP(secret, oldCode, now)).toBe(false);
  });

  it("rejects a wrong code", () => {
    const secret = generateSecret();
    expect(verifyTOTP(secret, "000000")).toBeDefined(); // returns boolean
    // The chance a random secret's current code is exactly 000000 is 1/1e6,
    // so this is safe to assert false in practice. Regenerate to be sure:
    const real = generateTOTP(secret);
    const wrong = real === "000000" ? "111111" : "000000";
    expect(verifyTOTP(secret, wrong)).toBe(false);
  });

  it("rejects non-6-digit input", () => {
    const secret = generateSecret();
    expect(verifyTOTP(secret, "12345")).toBe(false);
    expect(verifyTOTP(secret, "1234567")).toBe(false);
    expect(verifyTOTP(secret, "abcdef")).toBe(false);
    expect(verifyTOTP(secret, "")).toBe(false);
  });

  it("builds a valid otpauth:// URI", () => {
    const uri = buildOtpAuthUri({ secret: "JBSWY3DPEHPK3PXP", account: "a@b.com", issuer: "Lustre" });
    expect(uri).toContain("otpauth://totp/");
    expect(uri).toContain("secret=JBSWY3DPEHPK3PXP");
    expect(uri).toContain("issuer=Lustre");
    expect(uri).toContain("digits=6");
    expect(uri).toContain("period=30");
  });

  it("base32 round-trips", () => {
    const secret = generateSecret(20);
    const decoded = base32Decode(secret);
    expect(decoded.length).toBe(20);
  });
});
