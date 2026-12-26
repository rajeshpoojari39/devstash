import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  FREE_TIER_LIMITS,
  getUserProStatus,
  canCreateItem,
  canCreateCollection,
  canUseAiFeature,
} from "@/lib/usage-limits";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    item: {
      count: vi.fn(),
    },
    collection: {
      count: vi.fn(),
    },
  },
}));

describe("usage-limits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getUserProStatus", () => {
    it("returns true for a Pro user", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: true,
      } as never);

      const result = await getUserProStatus("user-pro");

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-pro" },
        select: { isPro: true },
      });
      expect(result).toBe(true);
    });

    it("returns false for a Free user", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);

      const result = await getUserProStatus("user-free");

      expect(result).toBe(false);
    });

    it("returns false when user is missing", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

      const result = await getUserProStatus("user-missing");

      expect(result).toBe(false);
    });

    it("returns false without querying when userId is empty", async () => {
      const result = await getUserProStatus("");

      expect(prisma.user.findUnique).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe("canCreateItem", () => {
    it("allows Pro users to create Pro item types (file, image) even with >= 50 items", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: true,
      } as never);

      const fileResult = await canCreateItem("user-pro", "file");
      const imageResult = await canCreateItem("user-pro", "image");

      expect(fileResult).toEqual({ allowed: true });
      expect(imageResult).toEqual({ allowed: true });
      expect(prisma.item.count).not.toHaveBeenCalled();
    });

    it("allows Free users below 50 items to create standard item types", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);
      vi.mocked(prisma.item.count).mockResolvedValue(
        FREE_TIER_LIMITS.MAX_ITEMS - 1,
      );

      const result = await canCreateItem("user-free", "snippet");

      expect(prisma.item.count).toHaveBeenCalledWith({
        where: { userId: "user-free" },
      });
      expect(result).toEqual({ allowed: true });
    });

    it("blocks Free users at or above 50 items", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);
      vi.mocked(prisma.item.count).mockResolvedValue(
        FREE_TIER_LIMITS.MAX_ITEMS,
      );

      const result = await canCreateItem("user-free", "snippet");

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("50 items");
    });

    it("blocks Free users attempting to create file or image items", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);

      const fileResult = await canCreateItem("user-free", "file");
      const imageResult = await canCreateItem("user-free", "image");

      expect(fileResult.allowed).toBe(false);
      expect(fileResult.reason).toContain("DevStash Pro");
      expect(imageResult.allowed).toBe(false);
      expect(imageResult.reason).toContain("DevStash Pro");
      expect(prisma.item.count).not.toHaveBeenCalled();
    });
  });

  describe("canCreateCollection", () => {
    it("allows Pro users to create collections even with >= 3 collections", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: true,
      } as never);

      const result = await canCreateCollection("user-pro");

      expect(result).toEqual({ allowed: true });
      expect(prisma.collection.count).not.toHaveBeenCalled();
    });

    it("allows Free users below 3 collections", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);
      vi.mocked(prisma.collection.count).mockResolvedValue(
        FREE_TIER_LIMITS.MAX_COLLECTIONS - 1,
      );

      const result = await canCreateCollection("user-free");

      expect(prisma.collection.count).toHaveBeenCalledWith({
        where: { userId: "user-free" },
      });
      expect(result).toEqual({ allowed: true });
    });

    it("blocks Free users at or above 3 collections", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);
      vi.mocked(prisma.collection.count).mockResolvedValue(
        FREE_TIER_LIMITS.MAX_COLLECTIONS,
      );

      const result = await canCreateCollection("user-free");

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("3 collections");
    });
  });

  describe("canUseAiFeature", () => {
    it("allows Pro users to use AI features", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: true,
      } as never);

      const result = await canUseAiFeature("user-pro");

      expect(result).toEqual({ allowed: true });
    });

    it("blocks Free users from using AI features", async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        isPro: false,
      } as never);

      const result = await canUseAiFeature("user-free");

      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("DevStash Pro");
    });
  });
});
