/**
 * Misc services — newsletter, reviews, fleet, support, vehicles,
 * addresses, and health check.  Grouped together because each endpoint
 * family is small enough that a dedicated file would be overkill.
 */

import { apiGet, apiPost } from "./api";
import type { HealthResponse, Review, FleetContract, Vehicle, Subscription } from "@/lib/types";

/* ----------------------------- health ----------------------------- */

export function checkHealth(): Promise<HealthResponse> {
  return apiGet<HealthResponse>("/api/health");
}

/* --------------------------- newsletter --------------------------- */

export function subscribeToNewsletter(email: string, source = "site"): Promise<{ ok: boolean }> {
  return apiPost<{ ok: boolean }>("/api/newsletter", { email, source });
}

/* ----------------------------- reviews ---------------------------- */

export function listReviews(): Promise<{ reviews: Review[] }> {
  return apiGet<{ reviews: Review[] }>("/api/reviews");
}

export interface CreateReviewPayload {
  authorName: string;
  authorRole?: string;
  rating: number;
  comment: string;
  area?: string;
}

export function createReview(payload: CreateReviewPayload): Promise<{ ok: boolean }> {
  return apiPost<{ ok: boolean }>("/api/reviews", payload);
}

/* ------------------------------ fleet ----------------------------- */

export function listFleetContracts(): Promise<{ contracts: FleetContract[] }> {
  return apiGet<{ contracts: FleetContract[] }>("/api/fleet");
}

/* ---------------------------- vehicles ---------------------------- */

export function listVehicles(): Promise<{ vehicles: Vehicle[] }> {
  return apiGet<{ vehicles: Vehicle[] }>("/api/vehicles");
}

export interface CreateVehiclePayload {
  make: string;
  model: string;
  year?: number;
  plate?: string;
  type: string;
  size?: string;
  color?: string;
}

export function createVehicle(payload: CreateVehiclePayload): Promise<{ vehicle: Vehicle }> {
  return apiPost<{ vehicle: Vehicle }>("/api/vehicles", payload);
}

/* ---------------------------- support ----------------------------- */

export interface CreateSupportTicketPayload {
  subject: string;
  message: string;
  priority?: string;
}

export function createSupportTicket(payload: CreateSupportTicketPayload): Promise<{ ok: boolean }> {
  return apiPost<{ ok: boolean }>("/api/support", payload);
}

/* --------------------------- subscriptions ------------------------ */

export function listMySubscriptions(): Promise<{ subscriptions: Subscription[] }> {
  return apiGet<{ subscriptions: Subscription[] }>("/api/subscriptions");
}
