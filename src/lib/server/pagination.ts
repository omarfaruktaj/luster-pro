/**
 * Shared pagination helpers for admin list APIs.
 *
 * All admin list endpoints follow the same pattern: accept `page` and `limit`
 * query params, return `{ items, total, page, limit, totalPages }`.
 */

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Parse page/limit from a URL searchParams, with sane defaults + bounds. */
export function parsePagination(searchParams: URLSearchParams): PaginationParams {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit")) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/** Build a paginated response object from raw items + total count. */
export function paginate<T>(items: T[], total: number, params: PaginationParams): PaginatedResponse<T> {
  return {
    items,
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.ceil(total / params.limit),
  };
}
