import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { ROUTES } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Lustre collects, uses, and protects your personal data in compliance with GDPR and UAE Data Protection Law.",
  alternates: { canonical: "https://lustre.ae/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="June 2025">
      <p>Lustre Mobile Car Wash LLC (&quot;Lustre&quot;, &quot;we&quot;, &quot;us&quot;) is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your personal data in compliance with the UAE Federal Decree-Law No. 45 of 2021 (Data Protection) and the EU General Data Protection Regulation (GDPR).</p>

      <h2>1. Data we collect</h2>
      <p>We collect information you provide directly: name, email, phone number, vehicle details, and booking addresses. We also collect usage data (pages visited, events) via cookies and analytics tools when you consent.</p>

      <h2>2. How we use your data</h2>
      <ul>
        <li>To provide and manage bookings, subscriptions, and fleet services.</li>
        <li>To send booking confirmations, reminders, and service updates via email, SMS, and WhatsApp.</li>
        <li>To process payments and issue invoices (including VAT).</li>
        <li>To improve our services through analytics and performance monitoring.</li>
        <li>To send marketing communications — only with your explicit consent, which you may withdraw at any time.</li>
      </ul>

      <h2>3. Legal basis (GDPR)</h2>
      <p>We process your data under: (a) performance of a contract (bookings), (b) legal obligation (VAT records), (c) legitimate interests (service improvement), and (d) your consent (marketing).</p>

      <h2>4. Data retention</h2>
      <p>Booking and financial records are retained for 7 years (UAE tax law). Marketing data is retained until you withdraw consent. You may request deletion of your account at any time via the customer portal.</p>

      <h2>5. Your rights</h2>
      <ul>
        <li>Access — request a copy of your data (available in your portal).</li>
        <li>Rectification — correct inaccurate data.</li>
        <li>Erasure — request account deletion (&quot;right to be forgotten&quot;).</li>
        <li>Portability — export your data in machine-readable format.</li>
        <li>Objection — opt out of marketing at any time.</li>
      </ul>

      <h2>6. Cookies</h2>
      <p>We use cookies for analytics and advertising. See our <Link href={ROUTES.cookiePolicy} className="text-gold underline">Cookie Policy</Link> for details. You can manage consent via the cookie banner.</p>

      <h2>7. Data sharing</h2>
      <p>We share data with payment processors (Stripe), analytics providers (Google, Meta), and communication tools (WhatsApp Business) — strictly under data processing agreements. We never sell your data.</p>

      <h2>8. Security</h2>
      <p>We use TLS encryption, hashed passwords (scrypt), httpOnly secure cookies, CSP headers, rate limiting, and regular security reviews. Access to personal data is role-restricted and audit-logged.</p>

      <h2>9. Contact</h2>
      <p>For privacy enquiries or to exercise your rights, email <a href="mailto:privacy@lustre.ae">privacy@lustre.ae</a> or write to: Data Protection Officer, Lustre Mobile Car Wash LLC, Business Bay, Dubai, UAE.</p>
    </LegalPage>
  );
}
