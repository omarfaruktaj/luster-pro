/**
 * Leads & quotes service — wraps the `/api/leads` and `/api/quotes`
 * endpoints.
 */

import { apiPost } from "./api";

export interface CreateLeadPayload {
  name: string;
  email?: string;
  phone: string;
  source?: string;
  type?: string;
  interest?: string;
  message?: string;
}

export interface QuotePayload {
  name: string;
  phone: string;
  email?: string;
  vehicleType: string;
  service: string;
  addons?: string[];
  location: string;
  message?: string;
}

export function createLead(payload: CreateLeadPayload): Promise<{ ok: boolean }> {
  return apiPost<{ ok: boolean }>("/api/leads", payload);
}

export function requestQuote(payload: QuotePayload): Promise<{ ok: boolean; message?: string }> {
  return apiPost<{ ok: boolean; message?: string }>("/api/quotes", payload);
}
