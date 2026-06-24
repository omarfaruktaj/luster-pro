import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms and conditions for using Lustre's mobile car wash and detailing services in Dubai.",
  alternates: { canonical: "https://lustre.ae/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="June 2025">
      <p>By booking a service or creating an account with Lustre, you agree to these terms.</p>

      <h2>1. Services</h2>
      <p>Lustre provides mobile car wash and detailing services at your specified location across Dubai. Services are subject to crew availability and weather conditions.</p>

      <h2>2. Bookings &amp; cancellations</h2>
      <p>Bookings can be rescheduled free of charge up to 4 hours before the scheduled time. Cancellations within 4 hours incur a 25% fee. Subscription members enjoy free rescheduling anytime.</p>

      <h2>3. Pricing &amp; payment</h2>
      <p>All prices are in AED and inclusive of 5% VAT. Payment is due at the time of booking (online) or upon service completion (cash). Subscription billing is recurring monthly.</p>

      <h2>4. Subscriptions</h2>
      <p>Subscription plans auto-renew monthly. You may pause, upgrade, downgrade, or cancel anytime from your portal. Unused washes roll over for 30 days.</p>

      <h2>5. Liability</h2>
      <p>Lustre carries comprehensive liability insurance. We are not liable for pre-existing damage, aftermarket modifications, or personal items left in vehicles. Any damage claims must be reported within 24 hours of service.</p>

      <h2>6. Acceptable use</h2>
      <p>You agree not to abuse the platform, submit false bookings, or harass our staff. We reserve the right to refuse service.</p>

      <h2>7. Governing law</h2>
      <p>These terms are governed by the laws of the Emirate of Dubai and the UAE. Disputes are subject to the jurisdiction of Dubai courts.</p>

      <h2>8. Changes</h2>
      <p>We may update these terms with 30 days&apos; notice. Continued use constitutes acceptance.</p>
    </LegalPage>
  );
}
