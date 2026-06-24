// Central data source for the Lustre platform

export interface ServiceDef {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  basePrice: number; // AED for sedan
  durationMin: number;
  icon: string;
  popular?: boolean;
  features: string[];
}

export const SERVICES: ServiceDef[] = [
  {
    slug: "express-wash",
    name: "Express Wash",
    tagline: "Quick refresh in 25 min",
    description:
      "Waterless exterior wash, wheel clean, tyre shine and glass wipe. Perfect for a weekly refresh.",
    basePrice: 49,
    durationMin: 25,
    icon: "droplets",
    features: ["Waterless exterior wash", "Wheel & tyre clean", "Tyre shine", "Glass cleaning"],
  },
  {
    slug: "premium-wash",
    name: "Premium Wash",
    tagline: "Inside & out, done right",
    description:
      "Full exterior wash plus interior vacuum, dashboard wipe-down and leather conditioning.",
    basePrice: 89,
    durationMin: 45,
    icon: "sparkles",
    popular: true,
    features: ["Everything in Express", "Interior vacuum", "Dashboard & console wipe", "Leather conditioning"],
  },
  {
    slug: "full-detail",
    name: "Full Detailing",
    tagline: "Showroom-grade transformation",
    description:
      "Deep interior & exterior detail, paint decontamination, clay bar, polish and protection.",
    basePrice: 349,
    durationMin: 180,
    icon: "gem",
    features: ["Paint decontamination", "Clay bar treatment", "Machine polish", "Interior deep clean", "Steam sanitize"],
  },
  {
    slug: "ceramic-coating",
    name: "Ceramic Coating",
    tagline: "5-year paint protection",
    description:
      "Professional-grade 9H ceramic coating for unbeatable gloss, hydrophobic protection and durability.",
    basePrice: 1200,
    durationMin: 480,
    icon: "shield",
    features: ["9H ceramic coating", "5-year warranty", "Hydrophobic finish", "UV & chemical resistance", "Free maintenance wash"],
  },
  {
    slug: "interior-deep",
    name: "Interior Deep Clean",
    tagline: "Like-new cabin freshness",
    description:
      "Steam cleaning, stain removal, odour elimination and leather rejuvenation for a pristine interior.",
    basePrice: 199,
    durationMin: 120,
    icon: "wind",
    features: ["Steam extraction", "Stain removal", "Leather rejuvenation", "Odour elimination", "AC vent sanitize"],
  },
  {
    slug: "engine-bay",
    name: "Engine Bay Clean",
    tagline: "Show-ready engine",
    description: "Safe degreasing and dressing of the engine bay for a clean, well-maintained look.",
    basePrice: 79,
    durationMin: 40,
    icon: "wrench",
    features: ["Safe degreasing", "Component dressing", "Battery terminal protect", "Detailed inspection"],
  },
];

export interface AddonDef {
  slug: string;
  name: string;
  price: number;
  icon: string;
}

export const ADDONS: AddonDef[] = [
  { slug: "wax", name: "Carnauba Wax", price: 39, icon: "sparkle" },
  { slug: "ceramic-spray", name: "Ceramic Spray Sealant", price: 59, icon: "shield" },
  { slug: "headlight", name: "Headlight Restoration", price: 89, icon: "lightbulb" },
  { slug: "engine", name: "Engine Bay Cleaning", price: 79, icon: "wrench" },
  { slug: "leather", name: "Leather Treatment", price: 69, icon: "armchair" },
  { slug: "odour", name: "Odor Removal (Ozone)", price: 75, icon: "wind" },
  { slug: "pet-hair", name: "Pet Hair Removal", price: 45, icon: "paw" },
  { slug: "bug", name: "Bug & Tar Removal", price: 35, icon: "bug" },
];

export type VehicleType = "SEDAN" | "SUV" | "LUXURY" | "SUPERCAR" | "VAN" | "FLEET";

export interface VehicleDef {
  type: VehicleType;
  label: string;
  multiplier: number;
  size: string;
  examples: string;
  icon: string;
}

export const VEHICLES: VehicleDef[] = [
  { type: "SEDAN", label: "Sedan", multiplier: 1.0, size: "Standard", examples: "Toyota Camry, Honda Accord, Nissan Altima", icon: "car" },
  { type: "SUV", label: "SUV", multiplier: 1.25, size: "Large", examples: "Land Cruiser, Patrol, Range Rover", icon: "car-front" },
  { type: "LUXURY", label: "Luxury", multiplier: 1.5, size: "Premium", examples: "Mercedes S-Class, BMW 7, Audi A8", icon: "crown" },
  { type: "SUPERCAR", label: "Supercar", multiplier: 2.0, size: "Exotic", examples: "Ferrari, Lamborghini, McLaren", icon: "rocket" },
  { type: "VAN", label: "Van", multiplier: 1.4, size: "Large", examples: "Toyota Hiace, Nissan Urvan", icon: "truck" },
  { type: "FLEET", label: "Fleet", multiplier: 0.85, size: "Bulk", examples: "5+ vehicles, corporate rates", icon: "building-2" },
];

export interface AreaDef {
  slug: string;
  name: string;
  emoji: string;
  short: string;
  popular?: boolean;
  responseMin: number;
  homes: string;
}

export const AREAS: AreaDef[] = [
  { slug: "dubai-marina", name: "Dubai Marina", emoji: "🏙️", short: "Towers & waterfront", popular: true, responseMin: 35, homes: "12,000+ apartments" },
  { slug: "palm-jumeirah", name: "Palm Jumeirah", emoji: "🌴", short: "Villas & fronds", popular: true, responseMin: 45, homes: "1,500+ villas" },
  { slug: "business-bay", name: "Business Bay", emoji: "💼", short: "Offices & condos", popular: true, responseMin: 30, homes: "9,000+ units" },
  { slug: "jvc", name: "JVC (Jumeirah Village Circle)", emoji: "🏡", short: "Villas & apartments", popular: true, responseMin: 40, homes: "8,500+ homes" },
  { slug: "jlt", name: "JLT", emoji: "🌆", short: "Lake towers", responseMin: 35, homes: "7,200+ apartments" },
  { slug: "downtown", name: "Downtown Dubai", emoji: "🏙️", short: "Burj district", popular: true, responseMin: 35, homes: "10,000+ units" },
  { slug: "dubai-hills", name: "Dubai Hills", emoji: "⛰️", short: "Golf villas", responseMin: 45, homes: "4,000+ villas" },
  { slug: "al-barsha", name: "Al Barsha", emoji: "🏘️", short: "Family villas", responseMin: 40, homes: "5,500+ homes" },
  { slug: "mirdif", name: "Mirdif", emoji: "🌳", short: "Suburban villas", responseMin: 50, homes: "6,000+ homes" },
  { slug: "motor-city", name: "Motor City", emoji: "🏎️", short: "Auto community", responseMin: 45, homes: "3,200+ homes" },
  { slug: "sports-city", name: "Sports City", emoji: "🏟️", short: "Stadium district", responseMin: 45, homes: "3,800+ units" },
  { slug: "al-furjan", name: "Al Furjan", emoji: "🏠", short: "Modern villas", responseMin: 50, homes: "4,500+ homes" },
  { slug: "discovery-gardens", name: "Discovery Gardens", emoji: "🌿", short: "Garden living", responseMin: 50, homes: "5,000+ apartments" },
  { slug: "arabian-ranches", name: "Arabian Ranches", emoji: "🐴", short: "Desert villas", responseMin: 50, homes: "3,800+ villas" },
  { slug: "silicon-oasis", name: "Silicon Oasis", emoji: "💻", short: "Tech hub", responseMin: 50, homes: "6,200+ units" },
  { slug: "damac-hills", name: "Damac Hills", emoji: "⛳", short: "Golf resort", responseMin: 50, homes: "3,500+ villas" },
];

export interface PlanDef {
  slug: "silver" | "gold" | "platinum";
  name: string;
  price: number;
  washes: string;
  washesPerMonth: number; // -1 unlimited
  accent: string;
  features: string[];
  popular?: boolean;
  saving: string;
}

export const PLANS: PlanDef[] = [
  {
    slug: "silver",
    name: "Silver",
    price: 149,
    washes: "4 washes / month",
    washesPerMonth: 4,
    accent: "from-muted-foreground/60 to-muted-foreground",
    saving: "Save 25%",
    features: ["4 Premium Washes monthly", "Any vehicle up to SUV", "Priority scheduling", "10% off all add-ons", "Service reminders", "Loyalty points"],
  },
  {
    slug: "gold",
    name: "Gold",
    price: 269,
    washes: "8 washes / month",
    washesPerMonth: 8,
    accent: "from-warning to-warning",
    saving: "Save 38%",
    popular: true,
    features: ["8 Premium Washes monthly", "Any vehicle up to Luxury", "Express priority queue", "15% off all add-ons", "Free wax monthly", "1 free Full Detail / year", "Dedicated support"],
  },
  {
    slug: "platinum",
    name: "Platinum",
    price: 499,
    washes: "Unlimited washes",
    washesPerMonth: -1,
    accent: "from-primary/60 to-primary",
    saving: "Unlimited value",
    features: ["Unlimited Premium Washes", "Any vehicle incl. Supercar", "Same-day guarantee", "25% off all add-ons", "Free ceramic spray / quarter", "2 free Full Details / year", "Concierge account manager", "Birthday detail gift"],
  },
];

export interface ReviewDef {
  name: string;
  role: string;
  area: string;
  rating: number;
  text: string;
  vehicle: string;
  avatar: string;
  date: string;
}

export const REVIEWS: ReviewDef[] = [
  { name: "Ahmed Al Mansoori", role: "Villa Owner", area: "Palm Jumeirah", rating: 5, vehicle: "Range Rover Autobiography", avatar: "AM", date: "2 days ago", text: "Absolutely flawless service. The team arrived 5 minutes early, the Range Rover looked better than the day I bought it. The ceramic coating finish is unreal. Worth every dirham." },
  { name: "Sarah Mitchell", role: "Marketing Executive", area: "Dubai Marina", rating: 5, vehicle: "BMW X5", avatar: "SM", date: "5 days ago", text: "Booked at 11pm, car was sparkling by 9am. The convenience is unbeatable — I never have to leave my apartment. This is the future of car care in Dubai." },
  { name: "Raj Patel", role: "Fleet Manager", area: "Business Bay", rating: 5, vehicle: "Fleet of 24", avatar: "RP", date: "1 week ago", text: "We manage 24 delivery vehicles across Dubai. Lustre's fleet platform handles everything — scheduling, invoicing, monthly reports. Our fleet has never looked better and we've cut cleaning costs by 30%." },
  { name: "Fatima Hassan", role: "Doctor", area: "Dubai Hills", rating: 5, vehicle: "Lexus RX", avatar: "FH", date: "1 week ago", text: "As a busy doctor, I simply don't have time for car washes. The Gold subscription is perfect — my Lexus is always pristine. The detailers are professional, punctual and respectful." },
  { name: "James Carter", role: "Expat Professional", area: "Downtown Dubai", rating: 5, vehicle: "Tesla Model S", avatar: "JC", date: "2 weeks ago", text: "The eco-friendly waterless approach sold me. My Tesla gets a showroom shine with zero water waste. The booking app is slick and the reminders are spot on. 10/10." },
  { name: "Layla Al Otaibi", role: "Influencer", area: "JVC", rating: 5, vehicle: "Mercedes G-Wagon", avatar: "LO", date: "2 weeks ago", text: "Obsessed. The before & after on my G-Wagon was content gold. The team even shared the photos with me. Premium service that matches the premium cars in this city." },
  { name: "Mohammed Reza", role: "Entrepreneur", area: "Business Bay", rating: 5, vehicle: "Porsche 911", avatar: "MR", date: "3 weeks ago", text: "I've tried every detailer in Dubai. Lustre is the only one that treats my 911 with the respect it deserves. Hand wash, no swirls, perfect finish every time." },
  { name: "Elena Volkov", role: "Real Estate Director", area: "Dubai Marina", rating: 5, vehicle: "Audi Q7", avatar: "EV", date: "3 weeks ago", text: "Reliability is everything in my line of work. Lustre has never missed an appointment in 8 months. The Platinum plan pays for itself. Cannot recommend enough." },
];

export interface GalleryItem {
  title: string;
  category: string;
  tag: string;
  image?: string;
  gradient: string;
}

export const GALLERY: GalleryItem[] = [
  { title: "Paint Correction", category: "Detailing", tag: "Before / After", gradient: "from-warning/30 to-navy" },
  { title: "Ceramic Coating", category: "Protection", tag: "5-Year", gradient: "from-info/30 to-navy" },
  { title: "Interior Deep Clean", category: "Interior", tag: "Steam", gradient: "from-success/30 to-navy" },
  { title: "Headlight Restoration", category: "Restoration", tag: "Like New", gradient: "from-primary/30 to-navy" },
  { title: "Luxury Detailing", category: "Premium", tag: "Hand Wash", gradient: "from-destructive/30 to-navy" },
  { title: "Fleet Washing", category: "Commercial", tag: "Bulk", gradient: "from-info/30 to-navy" },
];

export interface FaqDef {
  q: string;
  a: string;
  category: string;
}

export const FAQS: FaqDef[] = [
  { category: "Booking", q: "How do I book a car wash?", a: "You can book in under 60 seconds via our booking engine — select your vehicle, choose a service, pick add-ons, set your location and time, then pay online or cash. You'll receive instant confirmation via email, SMS and WhatsApp." },
  { category: "Booking", q: "How far in advance do I need to book?", a: "We offer same-day service across most of Dubai. Book before 11am for a same-day slot. For premium detailing and ceramic coating, we recommend 24–48 hours notice." },
  { category: "Booking", q: "Can I reschedule or cancel?", a: "Yes — reschedule free of charge up to 4 hours before your appointment. Cancellations within 4 hours incur a 25% fee. Subscription members enjoy free rescheduling anytime." },
  { category: "Pricing", q: "How is pricing calculated?", a: "Our smart pricing engine factors in your vehicle type & size, the selected service, add-ons, your location, urgency, and whether it's a weekend. Corporate fleet and subscription discounts apply automatically. You'll always see the final price before paying." },
  { category: "Pricing", q: "Is there a surcharge for weekends?", a: "A standard 15% weekend surcharge applies on Fridays and Saturdays for on-demand bookings. Subscription members and fleet contracts are exempt." },
  { category: "Pricing", q: "Do you offer corporate or fleet discounts?", a: "Absolutely. Fleet contracts of 5+ vehicles receive 15–30% off depending on volume and frequency. Contact our fleet team for a tailored proposal." },
  { category: "Service", q: "Is waterless wash safe for my car?", a: "Yes. Our waterless and low-water methods use premium pH-neutral formulas with high-lubricity polymers that lift dirt safely without scratching. It's safer than traditional methods and saves up to 200 litres per wash." },
  { category: "Service", q: "Do you service luxury and supercars?", a: "We specialise in luxury and exotic vehicles. Our detailers are trained on high-end paint systems and use only pH-neutral, manufacturer-safe products. Hand-wash only, two-bucket method, soft microfibre." },
  { category: "Service", q: "What areas of Dubai do you cover?", a: "All of Dubai — from Dubai Marina and Palm Jumeirah to Silicon Oasis and Arabian Ranches. We serve 16+ key neighbourhoods with dedicated coverage teams." },
  { category: "Subscriptions", q: "How do subscriptions work?", a: "Choose Silver (4 washes), Gold (8 washes) or Platinum (unlimited). Billing is monthly, you can pause or cancel anytime, and unused washes roll over for 30 days. Upgrade or downgrade whenever you like." },
  { category: "Subscriptions", q: "Can I pause my subscription?", a: "Yes — pause for up to 3 months without losing your plan or loyalty benefits. Perfect for travel. Resume with one tap from your customer portal." },
  { category: "Payments", q: "What payment methods do you accept?", a: "We accept all major credit/debit cards, Apple Pay, Google Pay, cash on completion, and bank transfer for fleet accounts. All online payments are processed via secure, PCI-compliant gateways." },
];

export interface FleetFeature {
  title: string;
  desc: string;
  icon: string;
}

export const FLEET_FEATURES: FleetFeature[] = [
  { title: "Fleet Dashboard", desc: "Track every vehicle, service status and cost in one real-time dashboard.", icon: "layout-dashboard" },
  { title: "Scheduled Services", desc: "Set recurring wash schedules per vehicle or per location automatically.", icon: "calendar-clock" },
  { title: "Contract Management", desc: "Digital contracts, SLAs, custom pricing and renewal automation.", icon: "file-text" },
  { title: "Multi-Vehicle Booking", desc: "Book 5 or 50 vehicles in a single flow with bulk scheduling.", icon: "cars" },
  { title: "Corporate Invoicing", desc: "Consolidated monthly invoicing with PO numbers and approval workflows.", icon: "receipt" },
  { title: "Monthly Reports", desc: "Automated usage, cost and compliance reports delivered monthly.", icon: "bar-chart-3" },
  { title: "Dedicated Account Manager", desc: "A single point of contact for all your fleet needs, 7 days a week.", icon: "user-check" },
  { title: "GPS-Tracked Service", desc: "Know exactly when and where each vehicle is serviced, with photo proof.", icon: "map-pin" },
];

export interface CorporateClient {
  name: string;
  industry: string;
}

export const CORPORATE_CLIENTS: CorporateClient[] = [
  { name: "Emirates Logistics", industry: "Logistics" },
  { name: "Careem Fleet", industry: "Ride-Hailing" },
  { name: "Aramex", industry: "Delivery" },
  { name: "Dubai Taxi Corp", industry: "Transport" },
  { name: "Hertz UAE", industry: "Car Rental" },
  { name: "Al Futtaim", industry: "Automotive" },
];

export interface TrustStat {
  label: string;
  value: string;
  sub: string;
}

export const TRUST_STATS: TrustStat[] = [
  { label: "Cars serviced", value: "127,840+", sub: "since 2021" },
  { label: "Google rating", value: "4.9★", sub: "2,147 reviews" },
  { label: "Avg. response", value: "38 min", sub: "across Dubai" },
  { label: "Live bookings", value: "312", sub: "in last 24h" },
];

// Programmeatic SEO combos
export const SEO_COMBOS = [
  "Car Wash Dubai Marina",
  "Car Detailing Dubai Marina",
  "Ceramic Coating Dubai Marina",
  "Mobile Car Wash Palm Jumeirah",
  "Car Detailing Palm Jumeirah",
  "Fleet Washing Business Bay",
  "Car Wash Downtown Dubai",
  "Mobile Car Wash JVC",
  "Ceramic Coating JLT",
  "Car Detailing Dubai Hills",
  "Car Wash Al Barsha",
  "Mobile Car Wash Mirdif",
];
