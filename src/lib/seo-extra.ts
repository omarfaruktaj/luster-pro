import { SEO_SERVICES, SEO_AREAS } from "./seo";

export interface QuestionPage {
  slug: string;
  question: string;
  shortTitle: string;
  category: string;
  answer: string;
  relatedService?: string;
  relatedArea?: string;
}

/** Question-based SEO pages targeting long-tail search queries. */
export const QUESTION_PAGES: QuestionPage[] = [
  {
    slug: "how-much-does-car-wash-cost-in-dubai",
    question: "How much does a car wash cost in Dubai?",
    shortTitle: "Car wash cost in Dubai",
    category: "Pricing",
    answer: "A car wash in Dubai typically costs between AED 49 and AED 1,200 depending on the service level. An express exterior wash starts at AED 49, a premium interior-and-exterior wash is AED 89, full detailing is AED 349, and professional ceramic coating is AED 1,200. Lustre's pricing is transparent and includes 5% VAT — use our instant quote tool for an exact price based on your vehicle type and location.",
  },
  {
    slug: "is-waterless-car-wash-safe",
    question: "Is waterless car wash safe for my car's paint?",
    shortTitle: "Waterless wash safety",
    category: "Services",
    answer: "Yes, waterless car wash is completely safe when performed correctly with the right products. Lustre uses premium pH-neutral formulas with high-lubricity polymers that encapsulate dirt particles, allowing them to be safely wiped away with soft microfibre cloths without scratching. Our two-bucket method and trained detailers ensure a swirl-free finish — it's actually gentler than automatic car washes that use harsh rotating brushes.",
  },
  {
    slug: "how-long-does-ceramic-coating-last",
    question: "How long does ceramic coating last in Dubai's climate?",
    shortTitle: "Ceramic coating lifespan",
    category: "Services",
    answer: "A professional 9H ceramic coating lasts 2-5 years, even in Dubai's harsh climate. Lustre's ceramic coating comes with a 5-year warranty. Dubai's intense UV, heat, and sand actually make ceramic coating more valuable — it provides UV resistance, hydrophobic protection, and chemical resistance that wax cannot. Proper maintenance (avoid automatic car washes, use pH-neutral shampoo) extends the coating's life.",
  },
  {
    slug: "what-is-included-in-full-car-detailing",
    question: "What is included in a full car detailing service?",
    shortTitle: "Full detailing inclusions",
    category: "Services",
    answer: "Full car detailing includes a comprehensive interior and exterior treatment: paint decontamination (clay bar), machine polish to remove swirl marks, exterior wax or sealant, interior vacuum, steam cleaning, leather conditioning, dashboard and console treatment, glass cleaning, wheel and tyre dressing, and engine bay cleaning. At Lustre, full detailing takes approximately 3 hours and leaves your car in showroom condition.",
  },
  {
    slug: "do-mobile-car-washes-come-to-your-home",
    question: "Do mobile car washes come to your home in Dubai?",
    shortTitle: "Mobile wash at home",
    category: "Services",
    answer: "Yes — mobile car wash services like Lustre come to your home, office, or apartment basement parking anywhere in Dubai. You don't need to drive anywhere. Our crews arrive fully equipped with all products and equipment. We cover 16+ areas including Dubai Marina, Palm Jumeirah, Downtown, Business Bay, JVC, JLT, Dubai Hills, and more. Average response time is 30-50 minutes depending on your location.",
  },
  {
    slug: "how-often-should-i-wash-my-car-in-dubai",
    question: "How often should I wash my car in Dubai?",
    shortTitle: "Wash frequency in Dubai",
    category: "Maintenance",
    answer: "In Dubai's climate, you should wash your car weekly if it's a daily driver. Dubai's dust storms, morning dew (which causes water spots), intense UV, and bird droppings (acidic) attack your paint daily. Weekly washing prevents contaminants from bonding. For weekend/garage-kept cars, every 2 weeks is sufficient. Luxury and supercars should be hand-washed weekly with a quarterly full detail. Lustre's subscription plans make weekly washing affordable.",
  },
  {
    slug: "can-i-book-a-car-wash-online-in-dubai",
    question: "Can I book a car wash online in Dubai?",
    shortTitle: "Online car wash booking",
    category: "Booking",
    answer: "Yes, you can book a mobile car wash online in Dubai in under 60 seconds. Lustre's booking engine lets you select your vehicle type, choose a service, add extras, set your location and preferred time, and pay online or cash. You'll receive instant confirmation via email, SMS, and WhatsApp. Same-day slots are available 7am-11pm across all 16+ Dubai service areas.",
  },
  {
    slug: "what-is-the-best-car-wash-subscription-in-dubai",
    question: "What is the best car wash subscription in Dubai?",
    shortTitle: "Best wash subscription",
    category: "Subscriptions",
    answer: "The best car wash subscription depends on your driving habits. Lustre offers three plans: Silver (AED 149/mo, 4 washes) for occasional drivers, Gold (AED 269/mo, 8 washes — most popular, saves 38%) for daily commuters, and Platinum (AED 499/mo, unlimited washes) for ride-hailing drivers and car enthusiasts. All plans include priority scheduling, add-on discounts, and loyalty points. You can pause, upgrade, or cancel anytime.",
  },
  {
    slug: "is-ceramic-coating-better-than-wax",
    question: "Is ceramic coating better than wax for cars in Dubai?",
    shortTitle: "Ceramic coating vs wax",
    category: "Comparison",
    answer: "Ceramic coating is significantly better than wax for Dubai's climate. Wax lasts only 4-6 weeks in Dubai's heat, offers no chemical resistance, and provides minimal UV protection. Ceramic coating lasts 2-5 years, is highly resistant to UV, chemicals, and minor scratches, and makes your car easier to clean. While ceramic coating costs more upfront (AED 1,200 vs AED 39 for wax), it pays for itself in longevity and paint protection.",
  },
  {
    slug: "do-car-wash-companies-offer-fleet-discounts-dubai",
    question: "Do car wash companies offer fleet discounts in Dubai?",
    shortTitle: "Fleet wash discounts",
    category: "Business",
    answer: "Yes, most professional car wash companies in Dubai offer fleet discounts. Lustre provides 15-30% off for fleets of 5+ vehicles, with custom contracts, consolidated monthly invoicing, scheduled recurring washes, GPS-tracked service, dedicated account managers, and monthly reports. Fleet washes start from AED 42 per vehicle. Contact our fleet team for a tailored proposal within 24 hours.",
  },
];

export interface ComparePage {
  slug: string;
  title: string;
  serviceA: string;
  serviceB: string;
  metaDescription: string;
  intro: string;
  rows: { feature: string; a: string; b: string }[];
  verdict: string;
  relatedService?: string;
}

export const COMPARE_PAGES: ComparePage[] = [
  {
    slug: "ceramic-coating-vs-wax-dubai",
    title: "Ceramic Coating vs Wax: Which Is Better in Dubai?",
    serviceA: "Ceramic Coating",
    serviceB: "Traditional Wax",
    metaDescription: "Ceramic coating vs wax for Dubai cars — compare durability, cost, protection, and value. Expert guide from Lustre.",
    intro: "Dubai's extreme heat, UV radiation, and sandstorms make paint protection essential. But should you choose ceramic coating or traditional wax? Here's a detailed comparison.",
    rows: [
      { feature: "Durability", a: "2-5 years", b: "4-6 weeks in Dubai heat" },
      { feature: "UV protection", a: "Excellent", b: "Moderate" },
      { feature: "Chemical resistance", a: "High (9H hardness)", b: "Low" },
      { feature: "Scratch resistance", a: "Resists minor scratches", b: "No scratch resistance" },
      { feature: "Hydrophobic", a: "Yes — water slides off", b: "Minimal" },
      { feature: "Cost", a: "AED 1,200 (one-time)", b: "AED 39 per application" },
      { feature: "Maintenance", a: "Low — wash less often", b: "High — reapply monthly" },
      { feature: "Best for", a: "Long-term owners (3+ years)", b: "Short-term or leased vehicles" },
    ],
    verdict: "If you plan to keep your car for more than a year in Dubai, ceramic coating is the clear winner. The upfront cost is offset by years of protection, reduced wash frequency, and preserved resale value. Wax is only suitable if you change cars annually or enjoy the application process.",
    relatedService: "ceramic-coating",
  },
  {
    slug: "mobile-car-wash-vs-traditional-car-wash-dubai",
    title: "Mobile Car Wash vs Traditional Car Wash in Dubai",
    serviceA: "Mobile Car Wash (Lustre)",
    serviceB: "Traditional Petrol Station Wash",
    metaDescription: "Mobile car wash vs traditional car wash in Dubai — compare convenience, cost, quality, and eco-friendliness.",
    intro: "Should you drive to a car wash, or have the car wash come to you? Here's how mobile car wash compares to the traditional petrol-station experience in Dubai.",
    rows: [
      { feature: "Convenience", a: "We come to you — home or office", b: "You drive there and wait" },
      { feature: "Time required", a: "Zero (we work while you do other things)", b: "30-60 min of waiting" },
      { feature: "Water usage", a: "Waterless — saves 200L per wash", b: "150-200L per wash" },
      { feature: "Paint safety", a: "Hand wash, two-bucket method", b: "Rotating brushes (swirl risk)" },
      { feature: "Interior cleaning", a: "Included in premium wash", b: "Often extra or basic" },
      { feature: "Booking", a: "60 seconds online, same-day", b: "Walk-in, may queue" },
      { feature: "Price (sedan)", a: "AED 49-89", b: "AED 25-50" },
      { feature: "Best for", a: "Busy professionals, families", b: "Budget-only washes" },
    ],
    verdict: "Mobile car wash wins on convenience, quality, and eco-friendliness. The small price premium is worth it for the time saved, superior hand-wash quality, and environmental benefit. Traditional washes are only better if price is your sole criterion.",
  },
  {
    slug: "express-wash-vs-premium-wash-dubai",
    title: "Express Wash vs Premium Wash: Which to Choose?",
    serviceA: "Express Wash",
    serviceB: "Premium Wash",
    metaDescription: "Express wash vs premium wash in Dubai — compare what's included, time, and price. Find the right service for your car.",
    intro: "Not sure whether to book an express wash or a premium wash? Here's a side-by-side comparison to help you choose.",
    rows: [
      { feature: "Duration", a: "25 minutes", b: "45 minutes" },
      { feature: "Exterior wash", a: "Yes", b: "Yes" },
      { feature: "Interior vacuum", a: "No", b: "Yes" },
      { feature: "Dashboard wipe", a: "No", b: "Yes" },
      { feature: "Leather conditioning", a: "No", b: "Yes" },
      { feature: "Wheel & tyre clean", a: "Yes", b: "Yes" },
      { feature: "Glass cleaning", a: "Yes", b: "Yes" },
      { feature: "Price (sedan)", a: "AED 49", b: "AED 89" },
      { feature: "Best for", a: "Weekly exterior refresh", b: "Inside-and-out clean" },
    ],
    verdict: "Choose Express Wash for a quick weekly exterior refresh. Choose Premium Wash when you want the interior cleaned too — it's the most popular service and the best value. If you subscribe to a monthly plan, Premium Washes are included.",
    relatedService: "premium-wash",
  },
  {
    slug: "car-detailing-vs-ceramic-coating-dubai",
    title: "Car Detailing vs Ceramic Coating: What's the Difference?",
    serviceA: "Full Detailing",
    serviceB: "Ceramic Coating",
    metaDescription: "Car detailing vs ceramic coating in Dubai — understand the difference and choose the right service for your vehicle.",
    intro: "Detailing and ceramic coating are often confused. Detailing restores your car's appearance; ceramic coating protects it. Here's the full comparison.",
    rows: [
      { feature: "Purpose", a: "Restore appearance", b: "Protect paint long-term" },
      { feature: "Process", a: "Decontaminate + polish + deep clean", b: "Apply liquid polymer coating" },
      { feature: "Duration", a: "3 hours", b: "Full day (8 hours)" },
      { feature: "Result", a: "Showroom-fresh look", b: "Glossy, protected shell" },
      { feature: "Durability", a: "Results last weeks", b: "Protection lasts 5 years" },
      { feature: "Price (sedan)", a: "AED 349", b: "AED 1,200" },
      { feature: "Recommended", a: "Quarterly", b: "Once, then maintain" },
      { feature: "Best for", a: "Restoring neglected cars", b: "Protecting good-condition paint" },
    ],
    verdict: "Detailing and ceramic coating complement each other. Get a full detail first to restore the paint, then apply ceramic coating to protect that finish for years. If your paint is already in good condition, go straight to ceramic coating.",
  },
  {
    slug: "subscription-vs-pay-as-you-go-car-wash-dubai",
    title: "Subscription vs Pay-As-You-Go: Which Saves More?",
    serviceA: "Monthly Subscription",
    serviceB: "Pay-As-You-Go",
    metaDescription: "Car wash subscription vs pay-as-you-go in Dubai — compare costs, savings, and benefits. Calculate which is cheaper.",
    intro: "If you wash your car regularly, should you subscribe or pay each time? Here's the math.",
    rows: [
      { feature: "Cost per wash (Gold plan)", a: "AED 34 (8 washes/mo)", b: "AED 89 per premium wash" },
      { feature: "Monthly cost (8 washes)", a: "AED 269", b: "AED 712" },
      { feature: "Monthly savings", a: "AED 443 (38% off)", b: "—" },
      { feature: "Priority scheduling", a: "Yes", b: "No" },
      { feature: "Add-on discounts", a: "15% off", b: "None" },
      { feature: "Free add-ons", a: "Free wax monthly", b: "None" },
      { feature: "Flexibility", a: "Pause/cancel anytime", b: "Full flexibility" },
      { feature: "Best for", a: "Daily drivers (2+ washes/week)", b: "Occasional washers (<1/week)" },
    ],
    verdict: "If you wash your car 2+ times per week, a Gold subscription saves you 38% — over AED 5,300 per year. If you wash less than once a week, pay-as-you-go is more cost-effective. Use our subscription calculator to see your exact savings.",
  },
  {
    slug: "waterless-wash-vs-traditional-wash-dubai",
    title: "Waterless Wash vs Traditional Water Wash in Dubai",
    serviceA: "Waterless Wash (Lustre)",
    serviceB: "Traditional Water Wash",
    metaDescription: "Waterless car wash vs traditional water wash in Dubai — compare safety, eco-friendliness, cost, and results.",
    intro: "Waterless car washing is growing in Dubai. But is it as good as a traditional water wash? Here's the comparison.",
    rows: [
      { feature: "Water used", a: "<1 litre", b: "150-200 litres" },
      { feature: "Paint safety", a: "Safe with proper products", b: "Safe with proper technique" },
      { feature: "Eco-friendliness", a: "Excellent — zero runoff", b: "Poor — water waste + runoff" },
      { feature: "Basement parking", a: "Yes — no water needed", b: "No — needs drainage" },
      { feature: "Time", a: "25 min", b: "30-45 min" },
      { feature: "Cost", a: "AED 49+", b: "AED 25-50" },
      { feature: "Dirt handling", a: "Light to moderate dirt", b: "Heavy mud and sand" },
      { feature: "Best for", a: "Weekly maintenance, apartments", b: "Off-road vehicles, heavy mud" },
    ],
    verdict: "Waterless washing is the future for urban Dubai — it's eco-friendly, works in basement parking, and is safe with quality products. For extremely muddy or off-road vehicles, a traditional water wash may be needed first. For regular weekly maintenance, waterless is superior.",
  },
];

export function getQuestionPage(slug: string): QuestionPage | undefined {
  return QUESTION_PAGES.find((q) => q.slug === slug);
}
export function getComparePage(slug: string): ComparePage | undefined {
  return COMPARE_PAGES.find((c) => c.slug === slug);
}
