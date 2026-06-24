/**
 * RFC 6238 TOTP (Time-based One-Time Password) implementation.
 *
 * Uses HMAC-SHA1 (the standard for authenticator apps like Google
 * Authenticator, Authy, 1Password). 30-second window, 6 digits.
 *
 * No external dependencies — only node:crypto.
 */
import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";

const WINDOW = 30; // seconds
const DIGITS = 6;
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Encode a Buffer to base32 (RFC 4648), used for otpauth URIs. */
export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

/** Decode a base32 string to a Buffer. */
export function base32Decode(str: string): Buffer {
  const cleaned = str.replace(/=+$/, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const c of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(c);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/** Generate a random base32 secret of the given byte length (default 20 = 160 bits). */
export function generateSecret(byteLen = 20): string {
  return base32Encode(randomBytes(byteLen));
}

/** Compute the TOTP code for a base32 secret at the given time (seconds). */
export function generateTOTP(secretBase32: string, time: number = Math.floor(Date.now() / 1000)): string {
  const counter = Math.floor(time / WINDOW);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const key = base32Decode(secretBase32);
  const hmac = createHmac("sha1", key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % Math.pow(10, DIGITS);
  return code.toString().padStart(DIGITS, "0");
}

/** Constant-time string comparison. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/**
 * Verify a TOTP code against a secret. Allows the previous window
 * (±30s) to tolerate clock drift between client and server.
 */
export function verifyTOTP(secretBase32: string, code: string, time: number = Math.floor(Date.now() / 1000)): boolean {
  if (!/^\d{6}$/.test(code)) return false;
  const current = generateTOTP(secretBase32, time);
  const prev = generateTOTP(secretBase32, time - WINDOW);
  return safeEqual(current, code) || safeEqual(prev, code);
}

/** Build an otpauth:// URI for QR-code provisioning (RFC 6238). */
export function buildOtpAuthUri(opts: { secret: string; account: string; issuer: string }): string {
  const issuerEnc = encodeURIComponent(opts.issuer);
  const accountEnc = encodeURIComponent(opts.account);
  const params = new URLSearchParams({
    secret: opts.secret,
    issuer: opts.issuer,
    algorithm: "SHA1",
    digits: String(DIGITS),
    period: String(WINDOW),
  });
  return `otpauth://totp/${issuerEnc}:${accountEnc}?${params.toString()}`;
}
