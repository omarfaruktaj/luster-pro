import {
  LayoutDashboard, CalendarClock, Crown, Car, Gift, FileText, LifeBuoy,
  MapPin, Settings,
} from "lucide-react";

export const SERVICE_LABELS: Record<string, string> = {
  "express-wash": "Express Wash",
  "premium-wash": "Premium Wash",
  "full-detail": "Full Detailing",
  "ceramic-coating": "Ceramic Coating",
  "interior-deep": "Interior Deep Clean",
  "engine-bay": "Engine Bay Clean",
};

export interface PortalNavEntry {
  slug: string; // route segment, "" for index
  label: string;
  icon: React.ElementType;
}

/** Portal navigation — each entry maps to a file-based route. */
export const PORTAL_NAV: PortalNavEntry[] = [
  { slug: "", label: "Dashboard", icon: LayoutDashboard },
  { slug: "bookings", label: "My Bookings", icon: CalendarClock },
  { slug: "subscription", label: "Subscription", icon: Crown },
  { slug: "vehicles", label: "My Vehicles", icon: Car },
  { slug: "rewards", label: "Rewards & Referrals", icon: Gift },
  { slug: "invoices", label: "Invoices", icon: FileText },
  { slug: "support", label: "Support", icon: LifeBuoy },
  { slug: "addresses", label: "Saved Addresses", icon: MapPin },
  { slug: "settings", label: "Account Settings", icon: Settings },
];
