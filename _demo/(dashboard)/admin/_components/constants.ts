import {
  LayoutDashboard, CalendarClock, Users, Truck, Star, Activity,
  ScrollText, Megaphone, Globe, Terminal, HardHat, KeyRound, FileText,
  LifeBuoy, Sparkles, Tag, Settings,
} from "lucide-react";
import type { Booking } from "@/lib/types";

/** Admin bookings endpoint joins a `customer` row onto each Booking. */
export type AdminBooking = Booking & { customer?: { name?: string | null } | null };

export const SERVICE_LABELS: Record<string, string> = {
  "express-wash": "Express Wash",
  "premium-wash": "Premium Wash",
  "full-detail": "Full Detailing",
  "ceramic-coating": "Ceramic Coating",
  "interior-deep": "Interior Deep Clean",
  "engine-bay": "Engine Bay Clean",
};

export interface AdminNavEntry {
  slug: string; // route segment, "" for index
  label: string;
  icon: React.ElementType;
}

/** Admin navigation — each entry maps to a file-based route. */
export const ADMIN_NAV: AdminNavEntry[] = [
  { slug: "", label: "Revenue Overview", icon: LayoutDashboard },
  { slug: "bookings", label: "Bookings", icon: CalendarClock },
  { slug: "leads", label: "Leads & CRM", icon: Users },
  { slug: "customers", label: "Customers", icon: Users },
  { slug: "staff", label: "Staff", icon: HardHat },
  { slug: "fleet", label: "Fleet", icon: Truck },
  { slug: "reviews", label: "Reviews", icon: Star },
  { slug: "blog", label: "Blog Posts", icon: FileText },
  { slug: "services", label: "Services", icon: Sparkles },
  { slug: "marketing", label: "Marketing", icon: Megaphone },
  { slug: "promos", label: "Promo Codes", icon: Tag },
  { slug: "support", label: "Support", icon: LifeBuoy },
  { slug: "analytics", label: "Analytics", icon: Activity },
  { slug: "seo", label: "SEO", icon: Globe },
  { slug: "permissions", label: "Permissions", icon: KeyRound },
  { slug: "scripts", label: "Custom Scripts", icon: Terminal },
  { slug: "audit", label: "Audit Logs", icon: ScrollText },
  { slug: "settings", label: "Settings", icon: Settings },
];
