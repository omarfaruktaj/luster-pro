// import { scrypt as _scrypt, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
// import { promisify } from "node:util";
// import { cookies } from "next/headers";
// // import { db } from "@/lib/server/db";

// const scrypt = promisify(_scrypt) as (
//   password: string,
//   salt: Buffer,
//   keylen: number
// ) => Promise<Buffer>;

// /**
//  * Session signing secret.
//  *
//  * In production, a missing or weak SESSION_SECRET is a CRITICAL vulnerability:
//  * an attacker who knows it can forge admin session cookies (HMAC is symmetric).
//  * We therefore fail fast at module load time when NODE_ENV=production.
//  *
//  * The dev fallback is ONLY acceptable for local development.
//  */
// function getSessionSecret(): string {
//   const s = process.env.SESSION_SECRET;
//   if (process.env.NODE_ENV === "production") {
//     if (!s || s.length < 32) {
//       throw new Error(
//         "FATAL: SESSION_SECRET must be set to a random string of >=32 chars in production."
//       );
//     }
//     return s;
//   }
//   return s || "lustre-dev-session-secret-change-in-prod";
// }
// const COOKIE_NAME = "lustre_session";
// const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// /* ============ Password hashing (scrypt) ============ */
// export async function hashPassword(password: string): Promise<string> {
//   const salt = randomBytes(16);
//   const derived = await scrypt(password, salt, 64);
//   return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
// }

// export async function verifyPassword(password: string, stored: string): Promise<boolean> {
//   try {
//     const [scheme, saltHex, hashHex] = stored.split("$");
//     if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
//     const salt = Buffer.from(saltHex, "hex");
//     const hash = Buffer.from(hashHex, "hex");
//     const derived = await scrypt(password, salt, 64);
//     return derived.length === hash.length && timingSafeEqual(derived, hash);
//   } catch {
//     return false;
//   }
// }

// /* ============ Session tokens (HMAC-signed) ============ */
// interface SessionPayload {
//   uid: string;
//   role: string;
//   exp: number;
// }

// function sign(payload: SessionPayload): string {
//   const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
//   const secret = getSessionSecret();
//   const sig = createHmac("sha256", secret).update(body).digest("base64url");
//   return `${body}.${sig}`;
// }

// function verify(token: string): SessionPayload | null {
//   try {
//     const [body, sig] = token.split(".");
//     if (!body || !sig) return null;
//     const secret = getSessionSecret();
//     const expected = createHmac("sha256", secret).update(body).digest("base64url");
//     if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
//     const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
//     if (payload.exp < Date.now()) return null;
//     return payload;
//   } catch {
//     return null;
//   }
// }

// /* ============ Cookie helpers ============ */
// export async function setSessionCookie(uid: string, role: string) {
//   const payload: SessionPayload = { uid, role, exp: Date.now() + SESSION_MAX_AGE * 1000 };
//   const token = sign(payload);
//   const store = await cookies();
//   store.set(COOKIE_NAME, token, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     path: "/",
//     maxAge: SESSION_MAX_AGE,
//   });
// }

// export async function clearSessionCookie() {
//   const store = await cookies();
//   store.delete(COOKIE_NAME);
// }

// /* ============ getSession — use in API routes / server components ============ */
// export async function getSession(): Promise<{ uid: string; role: string } | null> {
//   const store = await cookies();
//   const token = store.get(COOKIE_NAME)?.value;
//   if (!token) return null;
//   const payload = verify(token);
//   if (!payload) return null;
//   // Confirm user still exists and is not suspended/banned
//   const user = await db.user.findUnique({ where: { id: payload.uid }, select: { id: true, role: true, status: true } });
//   if (!user) return null;
//   // Suspended/banned users cannot access the app
//   if (user.status === "SUSPENDED" || user.status === "BANNED") return null;
//   return { uid: user.id, role: user.role };
// }

// export async function requireUser() {
//   const s = await getSession();
//   if (!s) throw new Error("UNAUTHORIZED");
//   return s;
// }

// export async function requireAdmin() {
//   const s = await getSession();
//   if (!s || s.role !== "ADMIN") throw new Error("FORBIDDEN");
//   return s;
// }

// export const SESSION_COOKIE = COOKIE_NAME;
