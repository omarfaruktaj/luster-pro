import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "Lustre's refund and cancellation policy for car wash, detailing, and subscription services.",
  alternates: { canonical: "https://lustre.ae/refund-policy" },
};

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy" updated="June 2025">
      <p>We want you to love every Lustre service. If something isn&apos;t right, here&apos;s how we make it right.</p>

      <h2>1. Cancellation refunds</h2>
      <ul>
        <li>Cancel 4+ hours before: full refund, no fees.</li>
        <li>Cancel within 4 hours: 75% refund (25% late-cancellation fee).</li>
        <li>No-show: non-refundable.</li>
        <li>Subscription members: free cancellation anytime.</li>
      </ul>

      <h2>2. Service quality guarantee</h2>
      <p>If you&apos;re not satisfied with the quality of a completed service, report it within 24 hours and we&apos;ll re-do the service free of charge or issue a full refund. This is our Showroom Shine Guarantee.</p>

      <h2>3. Subscription refunds</h2>
      <p>Subscription payments are non-refundable once a wash in the cycle has been used. Unused, unrolled washes may be used until the end of the billing cycle. Annual pre-payments are refunded pro-rata for unused months.</p>

      <h2>4. Refund processing</h2>
      <p>Approved refunds are processed to the original payment method within 5–10 business days. Cash payments are refunded via bank transfer.</p>

      <h2>5. How to request</h2>
      <p>Email <a href="mailto:refunds@lustre.ae">refunds@lustre.ae</a> or open a support ticket from your portal with your booking reference.</p>
    </LegalPage>
  );
}
