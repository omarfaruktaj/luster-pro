/**
 * Central site configuration for the Lustre platform.
 *
 * All hard-coded "magic values" — navigation links, contact details,
 * route paths, and brand metadata — live here so they can be changed
 * in one place and consumed by any module.
 */

/* ------------------------------------------------------------------ */
/*  Brand                                                              */
/* ------------------------------------------------------------------ */

export const SITE = {
  name: "Lustre",
  tagline: "Dubai · Car Care",
  domain: "lustre.ae",
  url: "https://lustre.ae",
  description:
    "Professional mobile car wash and detailing at your doorstep in Dubai. Book in under 60 seconds. Eco-friendly, premium quality, transparent pricing.",
  locale: "en_AE",
} as const;

/* ------------------------------------------------------------------ */
/*  Route paths                                                        */
/* ------------------------------------------------------------------ */

export const ROUTES = {
  home: "/",
  portal: "/portal",
  admin: "/admin",
  blog: "/blog",
  ar: "/ar",
  privacy: "/privacy",
  terms: "/terms",
  cookiePolicy: "/cookie-policy",
  refundPolicy: "/refund-policy",
} as const;

/* ------------------------------------------------------------------ */
/*  Contact details                                                    */
/* ------------------------------------------------------------------ */

export const CONTACT = {
  phone: "+97145551234",
  phoneDisplay: "+971 4 555 1234",
  whatsapp: "971500000000",
  whatsappDisplay: "+971 50 000 0000",
  whatsappUrl: "https://wa.me/971500000000",
  email: "hello@lustre.ae",
  hours: "7am – 11pm daily",
} as const;

/* ------------------------------------------------------------------ */
/*  Navbar navigation links                                            */
/*  `id` maps to a section element id on the home page.                */
/* ------------------------------------------------------------------ */

export interface NavLink {
  label: string;
  id: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "Services", id: "services" },
  { label: "Pricing", id: "pricing" },
  { label: "Plans", id: "subscriptions" },
  { label: "Fleet", id: "fleet" },
  { label: "Areas", id: "areas" },
  { label: "Reviews", id: "reviews" },
  { label: "FAQ", id: "faq" },
];

/* ------------------------------------------------------------------ */
/*  Social links                                                       */
/* ------------------------------------------------------------------ */

export const SOCIAL = {
  instagram: "https://www.instagram.com/lustre",
  facebook: "https://www.facebook.com/lustre",
  linkedin: "https://www.linkedin.com/company/lustre",
  twitter: "https://twitter.com/lustre",
} as const;

/* ------------------------------------------------------------------ */
/*  Gateway                                                            */
/*  The Caddy gateway requires XTransformPort on API requests.        */
/* ------------------------------------------------------------------ */

export const API_PORT = "3000";

/** Builds a relative API URL with the gateway port query param attached. */
export function apiUrl(path: string): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}XTransformPort=${API_PORT}`;
}
