/**
 * Shared TypeScript types used across the Lustre platform.
 *
 * These types model the domain entities (users, bookings, vehicles, etc.)
 * and the shapes returned by the API service layer in `src/services`.
 *
 * Keeping them in one place avoids circular imports and gives every
 * module a single source of truth for data contracts.
 */

/* ------------------------------------------------------------------ */
/*  Auth & session                                                     */
/* ------------------------------------------------------------------ */

export type UserRole = "CUSTOMER" | "ADMIN" | "FLEET_MANAGER";

export interface SessionUser {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  loyaltyPoints: number;
  referralCode: string | null;
}

/* ------------------------------------------------------------------ */
/*  Vehicles & services                                                */
/* ------------------------------------------------------------------ */

export type VehicleType = "SEDAN" | "SUV" | "LUXURY" | "SUPERCAR" | "VAN" | "FLEET";

export interface Vehicle {
  id: string;
  ownerId: string;
  make: string;
  model: string;
  year?: number | null;
  plate?: string | null;
  type: VehicleType;
  size: string;
  color?: string | null;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Bookings                                                           */
/* ------------------------------------------------------------------ */

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "REFUNDED" | "FAILED";
export type PaymentMethod = "CARD" | "CASH" | "APPLE_PAY" | "GOOGLE_PAY" | "BANK_TRANSFER";

export interface Booking {
  id: string;
  reference: string;
  customerId?: string | null;
  vehicleId?: string | null;
  vehicleType: VehicleType;
  serviceName: string;
  addonsJson: string;
  location: string;
  area?: string | null;
  scheduledAt: string;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  basePrice: number;
  addonsPrice: number;
  surcharge: number;
  discount: number;
  total: number;
  source: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/*  Subscriptions                                                      */
/* ------------------------------------------------------------------ */

export type PlanSlug = "SILVER" | "GOLD" | "PLATINUM";
export type SubscriptionStatus = "ACTIVE" | "PAUSED" | "CANCELLED";

export interface Subscription {
  id: string;
  customerId: string;
  plan: PlanSlug;
  status: SubscriptionStatus;
  washesUsed: number;
  washesLimit: number;
  pricePerMonth: number;
  startDate: string;
  nextBilling: string;
}

/* ------------------------------------------------------------------ */
/*  Leads & support                                                    */
/* ------------------------------------------------------------------ */

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "WON" | "LOST";
export type LeadSource = "GOOGLE_ADS" | "META_ADS" | "ORGANIC" | "REFERRAL" | "DIRECT";

export interface Lead {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  source: LeadSource;
  type: string;
  interest?: string | null;
  message?: string | null;
  score: number;
  status: LeadStatus;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  customerId?: string | null;
  subject: string;
  message: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  priority: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Reviews & fleet                                                    */
/* ------------------------------------------------------------------ */

export interface Review {
  id: string;
  authorName: string;
  authorRole?: string | null;
  rating: number;
  comment: string;
  source: string;
  area?: string | null;
  approved: boolean;
  createdAt: string;
}

export interface FleetContract {
  id: string;
  companyName: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string | null;
  vehicleCount: number;
  serviceFrequency: string;
  monthlyValue: number;
  status: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/*  Blog                                                               */
/* ------------------------------------------------------------------ */

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  coverImage?: string | null;
  authorName: string;
  published: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------------------------------------------ */
/*  Chat                                                               */
/* ------------------------------------------------------------------ */

export interface ChatMessage {
  id: string;
  session: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatHistoryItem {
  role: string;
  content: string;
}

/* ------------------------------------------------------------------ */
/*  API response helpers                                               */
/* ------------------------------------------------------------------ */

export interface ApiError {
  error: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  timestamp: string;
  db: "connected" | "disconnected";
  latency_ms: number;
  uptime: number;
  version: string;
}
