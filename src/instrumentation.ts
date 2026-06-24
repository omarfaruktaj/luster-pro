// /**
//  * Next.js instrumentation hook — runs once on server startup.
//  * Initializes Sentry (if configured) and other observability tools.
//  *
//  * @see skills/next-best-practices/error-handling.md — error monitoring
//  */
// export async function register() {
//   if (process.env.NEXT_RUNTIME === "nodejs") {
//     // Sentry server-side — only activates if SENTRY_DSN is set.
//     if (process.env.SENTRY_DSN) {
//       try {
//         // @ts-expect-error — @sentry/node is an optional dependency (installed in production only)
//         const Sentry = await import("@sentry/node");
//         Sentry.init({
//           dsn: process.env.SENTRY_DSN,
//           tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE) || 0.1,
//           environment: process.env.NODE_ENV,
//         });
//         console.log("[instrumentation] Sentry initialized.");
//       } catch (e) {
//         // @sentry/node not installed — log and continue. This is expected
//         // in dev environments where Sentry isn't configured.
//         console.warn("[instrumentation] Sentry init skipped (install @sentry/node to activate):", e);
//       }
//     }
//     console.log("[instrumentation] Server started — observability ready.");
//   }
// }
