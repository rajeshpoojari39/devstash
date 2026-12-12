import { describe, it, expect } from "vitest";
import {
  ITEMS_PER_PAGE,
  COLLECTIONS_PER_PAGE,
  DASHBOARD_COLLECTIONS_LIMIT,
  DASHBOARD_RECENT_ITEMS_LIMIT,
  parsePageParam,
  getPaginationInfo,
  buildPageHref,
  getVisiblePageNumbers,
} from "@/lib/pagination";

describe("pagination constants", () => {
  it("exports the expected page size and dashboard limit constants", () => {
    expect(ITEMS_PER_PAGE).toBe(21);
    expect(COLLECTIONS_PER_PAGE).toBe(21);
    expect(DASHBOARD_COLLECTIONS_LIMIT).toBe(6);
    expect(DASHBOARD_RECENT_ITEMS_LIMIT).toBe(10);
  });
});

describe("parsePageParam", () => {
  it("returns 1 for missing, empty, or invalid values", () => {
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam("")).toBe(1);
    expect(parsePageParam("0")).toBe(1);
    expect(parsePageParam("-3")).toBe(1);
    expect(parsePageParam("abc")).toBe(1);
    expect(parsePageParam("2.5")).toBe(1);
    expect(parsePageParam("2abc")).toBe(1);
  });

  it("parses valid positive integer strings and string arrays", () => {
    expect(parsePageParam("1")).toBe(1);
    expect(parsePageParam("3")).toBe(3);
    expect(parsePageParam(" 12 ")).toBe(12);
    expect(parsePageParam(["4", "9"])).toBe(4);
    expect(parsePageParam([])).toBe(1);
  });
});

describe("getPaginationInfo", () => {
  it("handles zero items cleanly", () => {
    expect(getPaginationInfo(0, 1, 21)).toEqual({
      currentPage: 1,
      pageSize: 21,
      totalItems: 0,
      totalPages: 1,
      skip: 0,
      take: 21,
      hasPrevious: false,
      hasNext: false,
    });
  });

  it("calculates skip/take and prev/next flags for multi-page datasets", () => {
    expect(getPaginationInfo(50, 1, 21)).toEqual({
      currentPage: 1,
      pageSize: 21,
      totalItems: 50,
      totalPages: 3,
      skip: 0,
      take: 21,
      hasPrevious: false,
      hasNext: true,
    });

    expect(getPaginationInfo(50, 2, 21)).toEqual({
      currentPage: 2,
      pageSize: 21,
      totalItems: 50,
      totalPages: 3,
      skip: 21,
      take: 21,
      hasPrevious: true,
      hasNext: true,
    });

    expect(getPaginationInfo(50, 3, 21)).toEqual({
      currentPage: 3,
      pageSize: 21,
      totalItems: 50,
      totalPages: 3,
      skip: 42,
      take: 21,
      hasPrevious: true,
      hasNext: false,
    });
  });

  it("clamps out-of-range requested pages", () => {
    expect(getPaginationInfo(50, 99, 21).currentPage).toBe(3);
    expect(getPaginationInfo(50, 99, 21).skip).toBe(42);
    expect(getPaginationInfo(50, 0, 21).currentPage).toBe(1);
    expect(getPaginationInfo(50, -5, 21).skip).toBe(0);
  });
});

describe("buildPageHref", () => {
  it("omits page query param for page 1", () => {
    expect(buildPageHref("/items/snippets", 1)).toBe("/items/snippets");
    expect(buildPageHref("/items/snippets", 0)).toBe("/items/snippets");
  });

  it("includes page query param for pages > 1", () => {
    expect(buildPageHref("/items/snippets", 2)).toBe("/items/snippets?page=2");
    expect(buildPageHref("/collections/col-1", 5)).toBe(
      "/collections/col-1?page=5",
    );
  });
});

describe("getVisiblePageNumbers", () => {
  it("returns all pages when totalPages <= 7", () => {
    expect(getVisiblePageNumbers(1, 1)).toEqual([1]);
    expect(getVisiblePageNumbers(2, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getVisiblePageNumbers(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("inserts ellipsis appropriately for large page counts", () => {
    expect(getVisiblePageNumbers(1, 10)).toEqual([1, 2, "ellipsis", 10]);
    expect(getVisiblePageNumbers(5, 10)).toEqual([
      1,
      "ellipsis",
      4,
      5,
      6,
      "ellipsis",
      10,
    ]);
    expect(getVisiblePageNumbers(10, 10)).toEqual([1, "ellipsis", 9, 10]);
  });
});
