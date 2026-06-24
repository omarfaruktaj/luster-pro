/**
 * Barrel file for the service layer.
 *
 * Import from `@/services` to get a clean, flat surface:
 *   import { login, createBooking, sendChatMessage } from "@/services";
 */

export { apiFetch, apiGet, apiPost, apiPatch, apiDelete, ApiRequestError } from "./api";
export * from "./auth";
export * from "./bookings";
export * from "./leads";
export * from "./chat";
export * from "./misc";
