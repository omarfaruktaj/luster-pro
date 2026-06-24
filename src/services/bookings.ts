/**
 * Booking service — wraps the `/api/bookings` endpoints.
 */

import { apiGet, apiPost } from "./api";
import type { Booking } from "@/lib/types";

export interface CreateBookingPayload {
  vehicleType: string;
  serviceName: string;
  addons?: string[];
  location: string;
  area?: string;
  lat?: number;
  lng?: number;
  scheduledAt: string;
  paymentMethod?: string;
  notes?: string;
  promoCode?: string;
}

export interface CreateBookingResponse {
  booking: Booking;
  paymentIntent?: {
    id: string;
    clientSecret: string;
    amount: number;
    currency: string;
    status: string;
  };
}

/** Create a new booking (optionally creating a payment intent). */
export function createBooking(payload: CreateBookingPayload): Promise<CreateBookingResponse> {
  return apiPost<CreateBookingResponse>("/api/bookings", payload);
}

/** List bookings for the current user. */
export function listMyBookings(): Promise<{ bookings: Booking[] }> {
  return apiGet<{ bookings: Booking[] }>("/api/bookings");
}

/** Get a single booking by id. */
export function getBooking(id: string): Promise<{ booking: Booking }> {
  return apiGet<{ booking: Booking }>(`/api/bookings/${id}`);
}
