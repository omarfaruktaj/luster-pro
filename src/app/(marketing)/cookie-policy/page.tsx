import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "How Lustre uses cookies and similar technologies, and how to manage your consent.",
  alternates: { canonical: "https://lustre.ae/cookie-policy" },
};

export default function CookiePage() {
  return (
    <LegalPage title="Cookie Policy" updated="June 2025">
      <p>Lustre uses cookies and similar technologies to operate, analyse, and improve our services. This policy explains what we use and how to manage consent.</p>

      <h2>1. Types of cookies</h2>
      <ul>
        <li><strong>Necessary</strong> — required for the site to function (authentication, cart). Always on.</li>
        <li><strong>Analytics</strong> — Google Analytics 4, Microsoft Clarity. Help us understand usage.</li>
        <li><strong>Advertising</strong> — Meta Pixel, TikTok Pixel, LinkedIn Insight, Google Ads. Power measurement and remarketing.</li>
        <li><strong>Functional</strong> — preferences, language. Improve your experience.</li>
      </ul>

      <h2>2. Consent</h2>
      <p>On first visit you&apos;ll see a consent banner. You can accept all, reject non-essential, or change your choice anytime by clearing your browser storage. We implement Google Consent Mode v2 — analytics and advertising scripts only run after you grant consent.</p>

      <h2>3. Third-party cookies</h2>
      <p>Our advertising and analytics partners may set their own cookies. See their policies: <a href="https://policies.google.com/technologies/cookies" target="_blank" rel="noopener">Google</a>, <a href="https://www.facebook.com/policies/cookies/" target="_blank" rel="noopener">Meta</a>, <a href="https://www.tiktok.com/legal/cookie-policy" target="_blank" rel="noopener">TikTok</a>, <a href="https://www.linkedin.com/legal/cookie-policy" target="_blank" rel="noopener">LinkedIn</a>.</p>

      <h2>4. Data retention</h2>
      <p>Analytics cookies retain data for up to 14 months (GA4). Advertising cookies follow each platform&apos;s retention rules.</p>

      <h2>5. Contact</h2>
      <p>Questions? Email <a href="mailto:privacy@lustre.ae">privacy@lustre.ae</a>.</p>
    </LegalPage>
  );
}
