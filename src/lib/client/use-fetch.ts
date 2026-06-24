"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface State<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Lightweight data-fetch hook backed by TanStack Query.
 *
 * This is a compatibility wrapper that preserves the existing `useFetch` API
 * while delegating to TanStack Query internally. All 30+ consumers get:
 * - Automatic caching + deduplication (same URL = one request)
 * - Background refetching on stale data
 * - Garbage collection of unused queries
 * - Mutation invalidation via `invalidateQueries`
 *
 * For new code, prefer using `useQuery` + `useMutation` directly.
 */
export function useFetch<T>(url: string | null): State<T> {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: url ? ["fetch", url] : ["fetch", "null"],
    queryFn: async () => {
      if (!url) return null;
      const res = await fetch(url, { cache: "no-store", credentials: "include" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      return json as T;
    },
    enabled: !!url,
  });

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: url ? ["fetch", url] : ["fetch", "null"] });
  }, [queryClient, url]);

  return {
    data: query.data ?? null,
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch,
  };
}

/**
 * Invalidate all cached queries matching a URL prefix.
 * Use after mutations to trigger background refetch.
 *
 * @example
 * const invalidate = useInvalidate();
 * await mutateBooking();
 * invalidate("/api/admin/bookings"); // refetch all booking queries
 */
export function useInvalidate() {
  const queryClient = useQueryClient();
  return useCallback(
    (urlPrefix: string) => {
      queryClient.invalidateQueries({
        queryKey: ["fetch"],
        predicate: (query) => {
          const key = query.queryKey;
          return key.length >= 2 && typeof key[1] === "string" && key[1].includes(urlPrefix);
        },
      });
    },
    [queryClient],
  );
}

/**
 * Invalidate all queries — nuclear option after complex mutations.
 */
export function useInvalidateAll() {
  const queryClient = useQueryClient();
  return useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);
}
