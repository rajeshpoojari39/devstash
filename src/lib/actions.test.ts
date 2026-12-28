import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const { mockRevalidatePath } = vi.hoisted(() => ({
  mockRevalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import { safeRevalidatePaths, validateInput } from "@/lib/actions";

describe("validateInput", () => {
  const schema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    count: z.number().int().positive(),
  });

  it("returns parsed data when validation succeeds", () => {
    const result = validateInput(
      schema,
      { name: "  DevStash  ", count: 3 },
      "Invalid payload.",
    );

    expect(result).toEqual({
      success: true,
      data: { name: "DevStash", count: 3 },
    });
  });

  it("returns first Zod issue message when validation fails", () => {
    const result = validateInput(
      schema,
      { name: "   ", count: 3 },
      "Invalid payload.",
    );

    expect(result).toEqual({
      success: false,
      error: "Name is required",
    });
  });

  it("returns fallback error when schema issues list is empty", () => {
    const emptyIssueSchema = {
      safeParse: () => ({
        success: false,
        error: { issues: [] },
      }),
    } as unknown as z.ZodType<unknown>;

    const result = validateInput(
      emptyIssueSchema,
      {},
      "Fallback validation error.",
    );

    expect(result).toEqual({
      success: false,
      error: "Fallback validation error.",
    });
  });
});

describe("safeRevalidatePaths", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls revalidatePath for every provided path", () => {
    safeRevalidatePaths(["/dashboard", "/items", "/collections"]);

    expect(mockRevalidatePath).toHaveBeenCalledTimes(3);
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(1, "/dashboard");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(2, "/items");
    expect(mockRevalidatePath).toHaveBeenNthCalledWith(3, "/collections");
  });

  it("ignores errors thrown by revalidatePath outside request contexts", () => {
    mockRevalidatePath.mockImplementationOnce(() => {
      throw new Error("static generation store missing");
    });

    expect(() => safeRevalidatePaths(["/dashboard", "/items"])).not.toThrow();
  });
});
