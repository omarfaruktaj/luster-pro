/**
 * Notification & Automation Service
 * Handles booking confirmations, reminders, review requests, and upsells.
 * In production, wire sendEmail() to an ESP (SendGrid/SES) and sendSMS() to Twilio.
 * Currently logs to stdout for observability + returns success.
 */

import { log } from "@/lib/server/logger";

export type NotificationChannel = "email" | "sms" | "whatsapp";

interface NotificationInput {
  to: string;
  channel: NotificationChannel;
  template: string;
  data: Record<string, string>;
}

const TEMPLATES: Record<string, { subject: string; body: (d: Record<string, string>) => string }> = {
  booking_confirmation: {
    subject: "✅ Booking Confirmed — {service} on {date}",
    body: (d) => `Hi ${d.name}! Your ${d.service} is confirmed for ${d.date} at ${d.location}. Reference: ${d.reference}. Total: AED ${d.total}. Our crew will arrive at your doorstep. Track via WhatsApp. — Lustre`,
  },
  booking_reminder_24h: {
    subject: "⏰ Reminder: {service} tomorrow at {time}",
    body: (d) => `Hi ${d.name}, reminding you about your ${d.service} tomorrow at ${d.time} at ${d.location}. See you soon! — Lustre`,
  },
  booking_reminder_2h: {
    subject: "🚗 Our crew is on the way — arriving in ~2 hours",
    body: (d) => `Hi ${d.name}, your Lustre detailer is arriving in about 2 hours for your ${d.service} at ${d.location}. Please ensure vehicle access. — Lustre`,
  },
  service_completed: {
    subject: "✨ Your {vehicle} is sparkling! Rate your service",
    body: (d) => `Hi ${d.name}, your ${d.service} is complete! We'd love your review: ${d.reviewUrl}. Refer a friend with code ${d.referralCode} and you both get AED 30 off. — Lustre`,
  },
  subscription_activated: {
    subject: "👑 Your {plan} plan is active!",
    body: (d) => `Welcome to Lustre ${d.plan}! You now have ${d.washes} washes per month. Book your first wash: ${d.bookingUrl}. — Lustre`,
  },
  welcome: {
    subject: "Welcome to Lustre 🚿",
    body: (d) => `Hi ${d.name}! Welcome to Lustre — Dubai's premium mobile car wash. Book your first service in 60 seconds: ${d.bookingUrl}. Use code LUSTRE15 for 15% off your first booking. — Lustre`,
  },
  password_reset: {
    subject: "Reset your Lustre password",
    body: (d) => `Hi ${d.name}, we received a request to reset your Lustre password. Click here to choose a new password (link expires in 30 minutes): ${d.resetUrl}. If you didn't request this, you can safely ignore this email. — Lustre`,
  },
};

export async function send(input: NotificationInput): Promise<boolean> {
  const tpl = TEMPLATES[input.template];
  if (!tpl) {
    log("warn", "Unknown notification template", { template: input.template });
    return false;
  }
  const subject = tpl.subject.replace(/\{(\w+)\}/g, (_, k) => input.data[k] || "");
  const body = tpl.body(input.data);

  // Route to the configured provider. When no provider keys are set, the
  // message is logged (dev mode) so the rest of the flow still works.
  // Set the env vars below to enable real delivery in production.
  try {
    if (input.channel === "email" && process.env.EMAIL_PROVIDER) {
      await sendEmail(input.to, subject, body);
    } else if (input.channel === "sms" && process.env.SMS_PROVIDER) {
      await sendSMS(input.to, body);
    } else if (input.channel === "whatsapp" && process.env.WHATSAPP_PROVIDER) {
      await sendWhatsApp(input.to, body);
    }
    log("info", "Notification dispatched", { channel: input.channel, to: input.to, template: input.template, subject, delivered: isProviderConfigured(input.channel) });
  } catch (err) {
    log("error", "Notification delivery failed", { channel: input.channel, to: input.to, template: input.template, error: String(err) });
    return false;
  }

  return true;
}

function isProviderConfigured(channel: NotificationChannel): boolean {
  if (channel === "email") return !!process.env.EMAIL_PROVIDER;
  if (channel === "sms") return !!process.env.SMS_PROVIDER;
  if (channel === "whatsapp") return !!process.env.WHATSAPP_PROVIDER;
  return false;
}

/**
 * Email delivery. Supports Resend (RESEND_API_KEY) or generic SMTP via Nodemailer.
 * Configure via EMAIL_PROVIDER=resend|smtp and the corresponding keys.
 */
async function sendEmail(to: string, subject: string, body: string): Promise<void> {
  const provider = process.env.EMAIL_PROVIDER;
  const from = process.env.EMAIL_FROM || "Lustre <hello@lustre.ae>";

  if (provider === "resend" && process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text: body }),
    });
    if (!res.ok) throw new Error(`Resend API error: ${res.status}`);
    return;
  }

  // Generic SMTP fallback is intentionally not implemented inline to avoid
  // a hard nodemailer dependency. Wire Nodemailer here if EMAIL_PROVIDER=smtp.
  throw new Error(`Email provider "${provider}" not implemented`);
}

/** SMS delivery via Twilio. */
async function sendSMS(to: string, body: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER;
  if (provider === "twilio" && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM) {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ From: process.env.TWILIO_FROM, To: to, Body: body }),
    });
    if (!res.ok) throw new Error(`Twilio API error: ${res.status}`);
    return;
  }
  throw new Error(`SMS provider "${provider}" not implemented`);
}

/** WhatsApp Business Cloud API delivery. */
async function sendWhatsApp(to: string, body: string): Promise<void> {
  const provider = process.env.WHATSAPP_PROVIDER;
  if (provider === "meta" && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) {
    const res = await fetch(`https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/[^0-9]/g, ""),
        type: "text",
        text: { body },
      }),
    });
    if (!res.ok) throw new Error(`WhatsApp API error: ${res.status}`);
    return;
  }
  throw new Error(`WhatsApp provider "${provider}" not implemented`);
}

/** Send multi-channel booking confirmation (email + SMS + WhatsApp). */
export async function notifyBookingConfirmed(p: {
  name: string; phone: string; email?: string; service: string; date: string; time?: string; location: string; reference: string; total: string;
}) {
  const data = { name: p.name, service: p.service, date: p.date, time: p.time || "", location: p.location, reference: p.reference, total: p.total };
  const tasks: Promise<boolean>[] = [send({ to: p.phone, channel: "whatsapp", template: "booking_confirmation", data })];
  if (p.email) tasks.push(send({ to: p.email, channel: "email", template: "booking_confirmation", data }));
  tasks.push(send({ to: p.phone, channel: "sms", template: "booking_confirmation", data }));
  await Promise.allSettled(tasks);
}

/** Send service-completed review request + referral offer. */
export async function notifyServiceCompleted(p: {
  name: string; phone: string; email?: string; service: string; vehicle: string; referralCode: string; reviewUrl: string;
}) {
  const data = { name: p.name, service: p.service, vehicle: p.vehicle, referralCode: p.referralCode, reviewUrl: p.reviewUrl };
  const tasks: Promise<boolean>[] = [send({ to: p.phone, channel: "whatsapp", template: "service_completed", data })];
  if (p.email) tasks.push(send({ to: p.email, channel: "email", template: "service_completed", data }));
  await Promise.allSettled(tasks);
}
