/**
 * Authentication service — wraps the `/api/auth/*` endpoints.
 *
 * Handles login, registration, logout, and fetching the current
 * session user.  All functions use the base `apiFetch` client which
 * transparently handles the gateway port and JSON serialisation.
 */

import { apiGet, apiPost } from "./api";
import type { SessionUser } from "@/lib/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface AuthResponse {
  user: SessionUser;
  message?: string;
}

/** Log in with email + password. */
export function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/api/auth/login", payload);
}

/** Register a new customer account. */
export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return apiPost<AuthResponse>("/api/auth/register", payload);
}

/** Clear the session cookie on the server. */
export function logout(): Promise<{ ok: boolean }> {
  return apiPost<{ ok: boolean }>("/api/auth/logout");
}

/** Fetch the currently authenticated user (or null). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const data = await apiGet<{ user: SessionUser | null }>("/api/auth/me");
    return data.user ?? null;
  } catch {
    return null;
  }
}
