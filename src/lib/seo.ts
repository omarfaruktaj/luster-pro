import { SERVICES, AREAS, type ServiceDef, type AreaDef } from "./data";

export interface ServiceMeta {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  basePrice: number;
  durationMin: number;
  icon: string;
  features: string[];
}

export interface AreaMeta {
  slug: string;
  name: string;
  short: string;
  emoji: string;
  responseMin: number;
  homes: string;
  lat: number;
  lng: number;
  blurb: string;
}

// Extend the marketing data with SEO-specific fields
export const SEO_SERVICES: ServiceMeta[] = [
  { slug: "mobile-car-wash", name: "Mobile Car Wash", shortName: "Car Wash", tagline: "Doorstep express wash in 25 min", description: "Professional waterless mobile car wash at your doorstep across Dubai. Eco-friendly, premium products, showroom shine in 25 minutes.", basePrice: 49, durationMin: 25, icon: "droplets", features: ["Waterless exterior wash", "Wheel & tyre clean", "Tyre shine", "Glass cleaning"] },
  { slug: "car-detailing", name: "Car Detailing", shortName: "Detailing", tagline: "Showroom-grade full detail", description: "Full interior & exterior car detailing in Dubai. Paint decontamination, clay bar, machine polish and protection for a showroom finish.", basePrice: 349, durationMin: 180, icon: "gem", features: ["Paint decontamination", "Clay bar treatment", "Machine polish", "Interior deep clean", "Steam sanitize"] },
  { slug: "ceramic-coating", name: "Ceramic Coating", shortName: "Ceramic Coating", tagline: "5-year paint protection", description: "Professional 9H ceramic coating in Dubai. Unbeatable gloss, hydrophobic protection and a 5-year warranty for your vehicle.", basePrice: 1200, durationMin: 480, icon: "shield", features: ["9H ceramic coating", "5-year warranty", "Hydrophobic finish", "UV & chemical resistance", "Free maintenance wash"] },
  { slug: "interior-deep-clean", name: "Interior Deep Clean", shortName: "Interior Cleaning", tagline: "Like-new cabin freshness", description: "Deep interior car cleaning in Dubai. Steam extraction, stain removal, leather rejuvenation and ozone odour elimination.", basePrice: 199, durationMin: 120, icon: "wind", features: ["Steam extraction", "Stain removal", "Leather rejuvenation", "Odour elimination", "AC vent sanitize"] },
  { slug: "premium-wash", name: "Premium Wash", shortName: "Premium Wash", tagline: "Inside & out, done right", description: "Premium mobile car wash in Dubai. Full exterior wash plus interior vacuum, dashboard wipe-down and leather conditioning.", basePrice: 89, durationMin: 45, icon: "sparkles", features: ["Exterior wash", "Interior vacuum", "Dashboard & console wipe", "Leather conditioning"] },
  { slug: "fleet-car-wash", name: "Fleet Car Wash", shortName: "Fleet Washing", tagline: "Bulk fleet cleaning & management", description: "Fleet car wash and detailing for logistics, delivery, rental and corporate fleets across Dubai. Scheduled service, consolidated invoicing, dedicated account manager.", basePrice: 42, durationMin: 25, icon: "truck", features: ["Fleet dashboard", "Scheduled services", "Multi-vehicle booking", "Corporate invoicing", "Monthly reports"] },
];

export const SEO_AREAS: AreaMeta[] = [
  { slug: "dubai-marina", name: "Dubai Marina", short: "Towers & waterfront", emoji: "🏙️", responseMin: 35, homes: "12,000+ apartments", lat: 25.0772, lng: 55.1390, blurb: "Dubai Marina's towering waterfront community is one of our busiest service zones. Our crews navigate the Marina gates daily, servicing everyone from BMW X5s in Marina Gate to Teslas in Princess Tower." },
  { slug: "palm-jumeirah", name: "Palm Jumeirah", short: "Villas & fronds", emoji: "🌴", responseMin: 45, homes: "1,500+ villas", lat: 25.1124, lng: 55.1390, blurb: "From frond villas to Atlantis penthouses, our Palm Jumeirah detailers are trained on luxury and supercar paint systems. Hand-wash only, two-bucket method, soft microfibre." },
  { slug: "business-bay", name: "Business Bay", short: "Offices & condos", emoji: "💼", responseMin: 30, homes: "9,000+ units", lat: 25.1865, lng: 55.2660, blurb: "Business Bay's corporate residents and fleet operators rely on Lustre for scheduled, discreet service in basement parking across Executive Towers, Bay Square and The Opus." },
  { slug: "jvc", name: "Jumeirah Village Circle", short: "Villas & apartments", emoji: "🏡", responseMin: 40, homes: "8,500+ homes", lat: 25.0594, lng: 55.2090, blurb: "JVC's family villas and apartment towers make it one of our highest-volume residential zones. Same-day slots available 7 days a week." },
  { slug: "jlt", name: "Jumeirah Lake Towers", short: "Lake towers", emoji: "🌆", responseMin: 35, homes: "7,200+ apartments", lat: 25.0674, lng: 55.1400, blurb: "JLT's cluster layout means our crews service multiple towers in a single visit — efficient scheduling keeps prices low for residents." },
  { slug: "downtown-dubai", name: "Downtown Dubai", short: "Burj district", emoji: "🏙️", responseMin: 35, homes: "10,000+ units", lat: 25.1972, lng: 55.2744, blurb: "From Burj Khalifa residents to Opera District penthouses, Downtown Dubai demands discretion and precision. Our detailers are valet-trained." },
  { slug: "dubai-hills", name: "Dubai Hills", short: "Golf villas", emoji: "⛰️", responseMin: 45, homes: "4,000+ villas", lat: 25.0686, lng: 55.2700, blurb: "Dubai Hills Estate's golf-course villas and Park Heights apartments are a core luxury zone for our ceramic coating and full-detail services." },
  { slug: "al-barsha", name: "Al Barsha", short: "Family villas", emoji: "🏘️", responseMin: 40, homes: "5,500+ homes", lat: 25.1088, lng: 55.2008, blurb: "Al Barsha's family homes and proximity to Mall of the Emirates make it a high-frequency wash zone for SUVs and family vehicles." },
  { slug: "mirdif", name: "Mirdif", short: "Suburban villas", emoji: "🌳", responseMin: 50, homes: "6,000+ homes", lat: 25.2160, lng: 55.4700, blurb: "Mirdif's suburban villas and Uptown Mirdif apartments benefit from our weekly subscription plans — the most popular plan in this area." },
  { slug: "motor-city", name: "Motor City", short: "Auto community", emoji: "🏎️", responseMin: 45, homes: "3,200+ homes", lat: 25.0510, lng: 55.2320, blurb: "Motor City's automotive community expects premium care. Our detailers service everything from daily drivers to track toys here." },
  { slug: "sports-city", name: "Dubai Sports City", short: "Stadium district", emoji: "🏟️", responseMin: 45, homes: "3,800+ units", lat: 25.0430, lng: 55.2340, blurb: "Dubai Sports City's residential towers and sports villas rely on our recurring wash subscriptions for year-round cleanliness." },
  { slug: "al-furjan", name: "Al Furjan", short: "Modern villas", emoji: "🏠", responseMin: 50, homes: "4,500+ homes", lat: 25.0460, lng: 55.1860, blurb: "Al Furjan's modern villas benefit from our eco-friendly waterless wash — perfect for the community's sustainability focus." },
  { slug: "discovery-gardens", name: "Discovery Gardens", short: "Garden living", emoji: "🌿", responseMin: 50, homes: "5,000+ apartments", lat: 25.0470, lng: 55.1490, blurb: "Discovery Gardens' garden-themed clusters and apartment towers make it a high-density zone for express and premium washes." },
  { slug: "arabian-ranches", name: "Arabian Ranches", short: "Desert villas", emoji: "🐴", responseMin: 50, homes: "3,800+ villas", lat: 25.0630, lng: 55.2520, blurb: "Arabian Ranches' desert-villa community trusts Lustre for dust-defeating express washes and quarterly full details." },
  { slug: "silicon-oasis", name: "Silicon Oasis", short: "Tech hub", emoji: "💻", responseMin: 50, homes: "6,200+ units", lat: 25.1310, lng: 55.3810, blurb: "Dubai Silicon Oasis's tech professionals appreciate our app-based booking and automated reminders — the modern way to care for your car." },
  { slug: "damac-hills", name: "Damac Hills", short: "Golf resort", emoji: "⛳", responseMin: 50, homes: "3,500+ villas", lat: 24.9850, lng: 55.2340, blurb: "Damac Hills' golf-resort villas and luxury apartments are a key zone for our ceramic coating and premium detailing services." },
];

export function getService(slug: string): ServiceMeta | undefined {
  return SEO_SERVICES.find((s) => s.slug === slug);
}
export function getArea(slug: string): AreaMeta | undefined {
  return SEO_AREAS.find((a) => a.slug === slug);
}

/** All programmatic service×location combos (6 services × 16 areas = 96 pages). */
export function getSeoCombos(): { service: ServiceMeta; area: AreaMeta; slug: string }[] {
  const combos: { service: ServiceMeta; area: AreaMeta; slug: string }[] = [];
  for (const service of SEO_SERVICES) {
    for (const area of SEO_AREAS) {
      combos.push({ service, area, slug: `${service.slug}-${area.slug}` });
    }
  }
  return combos;
}

/** Generate location-specific FAQs for schema. */
export function locationFaqs(service: ServiceMeta, area: AreaMeta) {
  return [
    {
      q: `How much is ${service.name.toLowerCase()} in ${area.name}?`,
      a: `Our ${service.name.toLowerCase()} in ${area.name} starts from AED ${service.basePrice}. Final pricing depends on your vehicle type, add-ons, and urgency. Use our instant quote tool for an exact price in seconds.`,
    },
    {
      q: `How long does ${service.name.toLowerCase()} take in ${area.name}?`,
      a: `${service.name} typically takes ${service.durationMin} minutes. Our ${area.name} crew arrives at your doorstep fully equipped, with an average response time of ${area.responseMin} minutes.`,
    },
    {
      q: `Do you cover ${area.name} for mobile car wash?`,
      a: `Yes — ${area.name} is one of our core service areas. ${area.blurb} Book in under 60 seconds and we'll come to you.`,
    },
    {
      q: `Is ${service.name.toLowerCase()} in ${area.name} eco-friendly?`,
      a: `Absolutely. We use premium pH-neutral, biodegradable, waterless and low-water formulas that save up to 200 litres per wash — safer for your car's paint and the environment.`,
    },
  ];
}
