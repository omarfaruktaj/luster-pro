/**
 * Base HTTP client for browser-side API calls.
 *
 * Every request goes through the Caddy gateway, which requires the
 * `XTransformPort` query param.  The `apiUrl()` helper from the site
 * config attaches it automatically so service modules don't have to
 * think about it.
 */

import { apiUrl } from "@/config/site";
import type { ApiError } from "@/lib/types";

export class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

interface FetchOptions extends RequestInit {
  /** Send JSON body (auto-stringified). */
  json?: unknown;
}

/**
 * Thin wrapper around `fetch` that:
 *  - attaches the gateway port,
 *  - serialises JSON bodies,
 *  - parses the JSON response,
 *  - throws an `ApiRequestError` on non-2xx responses.
 */
export async function apiFetch<T>(
  path: string,
  opts: FetchOptions = {},
): Promise<T> {
  const { json, headers, ...rest } = opts;
  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(headers as Record<string, string>),
  };

  let body = rest.body;
  if (json !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  const res = await fetch(apiUrl(path), { ...rest, headers: finalHeaders, body });
  const text = await res.text();

  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "error" in data
        ? String((data as ApiError).error)
        : null) ?? `Request failed (${res.status})`;
    throw new ApiRequestError(message, res.status);
  }

  return data as T;
}

/** Convenience GET. */
export const apiGet = <T>(path: string, opts?: FetchOptions) =>
  apiFetch<T>(path, { ...opts, method: "GET" });

/** Convenience POST with JSON body. */
export const apiPost = <T>(path: string, json?: unknown, opts?: FetchOptions) =>
  apiFetch<T>(path, { ...opts, method: "POST", json });

/** Convenience PATCH with JSON body. */
export const apiPatch = <T>(path: string, json?: unknown, opts?: FetchOptions) =>
  apiFetch<T>(path, { ...opts, method: "PATCH", json });

/** Convenience DELETE. */
export const apiDelete = <T>(path: string, opts?: FetchOptions) =>
  apiFetch<T>(path, { ...opts, method: "DELETE" });
