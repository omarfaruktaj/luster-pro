import type { Metadata } from "next";
import { ArabicLanding } from "./_components/arabic-landing";

export const metadata: Metadata = {
  title: "لسترة — غسيل سيارات متنقل فاخر وخدمات تفصيل في دبي",
  description: "غسيل سيارات احترافي وتفصيل عند باب منزلك في جميع أنحاء دبي. خدمة صديقة للبيئة، جودة استثنائية، أسعار شفافة. احجز في أقل من 60 ثانية.",
  alternates: {
    canonical: "https://lustre.ae/ar",
    languages: { "ar-AE": "https://lustre.ae/ar", "en-AE": "https://lustre.ae" },
  },
  openGraph: {
    title: "لسترة — غسيل سيارات متنقل فاخر في دبي",
    description: "غسيل سيارات احترافي عند باب منزلك. احجز في 60 ثانية.",
    url: "https://lustre.ae/ar",
    locale: "ar_AE",
    type: "website",
    siteName: "Lustre",
  },
};

export default function ArabicPage() {
  return <ArabicLanding />;
}
