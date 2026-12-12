export const ITEMS_PER_PAGE = 21;
export const COLLECTIONS_PER_PAGE = 21;
export const DASHBOARD_COLLECTIONS_LIMIT = 6;
export const DASHBOARD_RECENT_ITEMS_LIMIT = 10;

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  skip: number;
  take: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationInfo;
}

/**
 * Safely parses a `page` search param into a positive integer >= 1.
 * Defaults to 1 when missing, invalid, or less than 1.
 */
export function parsePageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return 1;
  }

  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return 1;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
}

/**
 * Computes clamped pagination metadata and Prisma `skip`/`take` bounds.
 */
export function getPaginationInfo(
  totalItems: number,
  requestedPage: number,
  pageSize: number,
): PaginationInfo {
  const safeTotal =
    Number.isFinite(totalItems) && totalItems > 0 ? Math.floor(totalItems) : 0;
  const safePageSize =
    Number.isFinite(pageSize) && pageSize > 0
      ? Math.floor(pageSize)
      : ITEMS_PER_PAGE;
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const safeRequested =
    Number.isFinite(requestedPage) && requestedPage >= 1
      ? Math.floor(requestedPage)
      : 1;
  const currentPage = Math.min(safeRequested, totalPages);
  const skip = (currentPage - 1) * safePageSize;

  return {
    currentPage,
    pageSize: safePageSize,
    totalItems: safeTotal,
    totalPages,
    skip,
    take: safePageSize,
    hasPrevious: currentPage > 1,
    hasNext: currentPage < totalPages,
  };
}

/**
 * Builds a pagination URL preserving clean URLs for page 1.
 */
export function buildPageHref(basePath: string, page: number): string {
  if (page <= 1) {
    return basePath;
  }
  return `${basePath}?page=${page}`;
}

/**
 * Computes compact page number sequence with ellipsis markers for large ranges.
 */
export function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);

  return pages;
}
