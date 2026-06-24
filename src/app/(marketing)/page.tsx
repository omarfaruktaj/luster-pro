/**
 * Home — the Lustre marketing landing page.
 *
 * Composed of self-contained section components.  The page itself is a
 * thin wrapper that provides the page shell (sticky navbar + footer) and
 * renders the marketing sections in order.
 *
 * After the route refactor the customer portal lives at `/portal` and
 * the admin console at `/admin`; this page is purely the public site.
 */

import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Hero } from "@/components/site/hero";
import { TrustBar } from "@/components/site/trust-bar";
import { Services } from "@/components/site/services";
import { WhyLustre, PartnerSection, FinalCta } from "@/components/site/why-lustre";
import { PricingDemo } from "@/components/site/pricing-demo";
import { Subscriptions } from "@/components/site/subscriptions";
import { AreasServed } from "@/components/site/areas";
import { Fleet } from "@/components/site/fleet";
import { Reviews } from "@/components/site/reviews";
import { Gallery } from "@/components/site/gallery";
import { Faq } from "@/components/site/faq";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";
import { ScrollProgress } from "@/components/premium/scroll-progress";
import { HomeScrollTarget } from "@/components/site/home-scroll-target";
import { jsonLd } from "@/lib/json-ld";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Lustre — Premium Mobile Car Wash & Detailing Across Dubai",
  description:
    "Professional mobile car wash and detailing at your doorstep in Dubai. Book in under 60 seconds. Eco-friendly, premium quality, transparent pricing.",
  alternates: { canonical: SITE.url },
  openGraph: {
    title: "Lustre — Premium Mobile Car Wash & Detailing Across Dubai",
    description:
      "Professional car cleaning at your doorstep. Book in less than 60 seconds. Serving all of Dubai.",
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
    locale: SITE.locale,
  },
};

export default function Home() {
  // WebSite schema — helps search engines understand the site entity.
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "en-AE",
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }} />
      <ScrollProgress />
      <Navbar />

      <main id="main-content" className="flex-1">
        <Hero />
        <TrustBar />
        <Services />
        <WhyLustre />
        <PricingDemo />
        <Subscriptions />
        <AreasServed />
        <Fleet />
        <Reviews />
        <Gallery />
        <Faq />
        <PartnerSection />
        <Contact />
        <FinalCta />
      </main>

      <Footer />

      {/* Consumes any pending scroll target stashed by `goHomeAndScroll` */}
      <HomeScrollTarget />
    </div>
  );
}
