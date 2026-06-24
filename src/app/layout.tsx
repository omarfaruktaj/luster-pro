import type { Metadata, Viewport } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { AnalyticsHead } from "@/components/site/analytics-head";
import { OrganizationSchema } from "@/components/site/organization-schema";
import { CustomScriptsLoader } from "@/components/site/custom-scripts-loader";
import { GlobalOverlays } from "@/components/site/global-overlays";
import { QueryProvider } from "@/components/providers/query-provider";
import { SITE, SOCIAL } from "@/config/site";
import { jsonLd } from "@/lib/json-ld";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Lustre — Premium Mobile Car Wash & Detailing Across Dubai",
    template: "%s | Lustre",
  },
  description: SITE.description,
  keywords: [
    "mobile car wash Dubai",
    "car detailing Dubai",
    "ceramic coating Dubai",
    "car wash Dubai Marina",
    "mobile car cleaning",
    "fleet washing Dubai",
    "luxury car care Dubai",
  ],
  authors: [{ name: SITE.name }],
  metadataBase: new URL(SITE.url),
  alternates: {
    canonical: SITE.url,
    languages: {
      "en-AE": SITE.url,
      "ar-AE": `${SITE.url}/ar`,
    },
  },
  openGraph: {
    title: "Lustre — Premium Mobile Car Wash & Detailing Across Dubai",
    description:
      "Professional car cleaning at your doorstep. Book in less than 60 seconds. Serving all of Dubai.",
    url: SITE.url,
    siteName: SITE.name,
    type: "website",
    locale: SITE.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "Lustre — Premium Mobile Car Wash & Detailing Dubai",
    description: "Professional car cleaning at your doorstep. Book in 60 seconds.",
  },
  robots: { index: true, follow: true },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

/**
 * Viewport configuration — kept separate from `metadata` for streaming support.
 * @see skills/next-best-practices/metadata.md — Viewport
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#07111F" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="alternate" hrefLang="en-ae" href={SITE.url} />
        <link rel="alternate" hrefLang="ar-ae" href={`${SITE.url}/ar`} />
        <link rel="alternate" hrefLang="x-default" href={SITE.url} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "AutoWash",
              name: "Lustre Mobile Car Wash & Detailing",
              image: `${SITE.url}/og.jpg`,
              description:
                "Premium mobile car wash and detailing service across Dubai. Doorstep service, eco-friendly, transparent pricing.",
              url: SITE.url,
              telephone: "+97145551234",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Dubai",
                addressCountry: "AE",
              },
              areaServed: "Dubai",
              priceRange: "AED 49 - AED 1200",
              openingHoursSpecification: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
                opens: "07:00",
                closes: "23:00",
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.9",
                reviewCount: "2147",
              },
              sameAs: [
                SOCIAL.instagram,
                SOCIAL.facebook,
                SOCIAL.linkedin,
              ],
            }),
          }}
        />
        <AnalyticsHead />
        <OrganizationSchema />
      </head>
      <body
        className={`${inter.variable} ${fraunces.variable} ${jetbrains.variable} antialiased bg-background text-foreground`}
      >
        <QueryProvider>
          {/* Skip-to-main-content link for keyboard navigation (ui-ux-pro-max: Skip Links) */}
          <a href="#main-content" className="skip-link">Skip to main content</a>
          {children}
          <SonnerToaster position="top-center" richColors closeButton />
          <CustomScriptsLoader />
          {/* Global overlays persist across route navigations */}
          <GlobalOverlays />
        </QueryProvider>
      </body>
    </html>
  );
}
