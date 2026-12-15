import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createCollection,
  updateCollection,
  deleteCollection,
  toggleCollectionFavorite,
  getAllCollections,
  getAllCollectionsPaginated,
  getCollectionById,
  getCollectionByIdPaginated,
  getDashboardCollections,
  getFavoriteCollections,
} from "@/lib/db/collections";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    collection: {
      create: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    itemCollection: {
      findMany: vi.fn(),
    },
    item: {
      count: vi.fn(),
    },
  },
}));

describe("createCollection DB helper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a user-scoped collection with trimmed name and description", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.create).mockResolvedValue({
      id: "col-123",
      name: "React Patterns",
      description: "Hooks and patterns",
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
    });

    const result = await createCollection("user-1", {
      name: "  React Patterns  ",
      description: "  Hooks and patterns  ",
    });

    expect(prisma.collection.create).toHaveBeenCalledWith({
      data: {
        name: "React Patterns",
        description: "Hooks and patterns",
        userId: "user-1",
      },
    });

    expect(result).toEqual({
      id: "col-123",
      name: "React Patterns",
      description: "Hooks and patterns",
      isFavorite: false,
      itemCount: 0,
      accentColor: "neutral",
      typeIcons: ["folder"],
      createdAt: now,
      updatedAt: now,
    });
  });

  it("stores null description when description is omitted or whitespace-only", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.create).mockResolvedValue({
      id: "col-124",
      name: "Terminal",
      description: null,
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
    });

    await createCollection("user-1", {
      name: "Terminal",
      description: "   ",
    });

    expect(prisma.collection.create).toHaveBeenCalledWith({
      data: {
        name: "Terminal",
        description: null,
        userId: "user-1",
      },
    });
  });

  it("throws an error if userId is missing", async () => {
    await expect(
      createCollection("", { name: "My Collection" }),
    ).rejects.toThrow("User ID is required");
    expect(prisma.collection.create).not.toHaveBeenCalled();
  });

  it("throws an error if name is empty or whitespace-only", async () => {
    await expect(
      createCollection("user-1", { name: "   " }),
    ).rejects.toThrow("Collection name is required");
    expect(prisma.collection.create).not.toHaveBeenCalled();
  });
});

describe("getDashboardCollections user scoping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("queries collections strictly scoped to the provided userId", async () => {
    vi.mocked(prisma.collection.findMany).mockResolvedValue([]);

    const result = await getDashboardCollections("user-42", 12);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.collection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-42" },
        take: 12,
        orderBy: { updatedAt: "desc" },
      }),
    );
    expect(result).toEqual([]);
  });
});

describe("getAllCollections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns empty array when userId is empty", async () => {
    const result = await getAllCollections("");

    expect(prisma.collection.findMany).not.toHaveBeenCalled();
    expect(result).toEqual([]);
  });

  it("queries all collections for user ordered by favorite and updatedAt and computes accentColor and typeIcons", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      {
        id: "col-1",
        name: "React Patterns",
        description: "Hooks and patterns",
        isFavorite: true,
        userId: "user-1",
        defaultTypeId: null,
        createdAt: now,
        updatedAt: now,
        defaultType: null,
        items: [
          { item: { itemType: { name: "snippet", color: "#3b82f6", icon: "Code" } } },
          { item: { itemType: { name: "snippet", color: "#3b82f6", icon: "Code" } } },
          { item: { itemType: { name: "note", color: "#fde047", icon: "StickyNote" } } },
        ],
        _count: { items: 3 },
      },
      {
        id: "col-2",
        name: "Empty Collection",
        description: null,
        isFavorite: false,
        userId: "user-1",
        defaultTypeId: null,
        createdAt: now,
        updatedAt: now,
        defaultType: null,
        items: [],
        _count: { items: 0 },
      },
    ] as never);

    const result = await getAllCollections("user-1");

    expect(prisma.collection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1" },
        orderBy: [{ isFavorite: "desc" }, { updatedAt: "desc" }],
      }),
    );

    expect(result).toEqual([
      {
        id: "col-1",
        name: "React Patterns",
        description: "Hooks and patterns",
        isFavorite: true,
        itemCount: 3,
        accentColor: "blue",
        typeIcons: ["snippet", "note"],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "col-2",
        name: "Empty Collection",
        description: null,
        isFavorite: false,
        itemCount: 0,
        accentColor: "neutral",
        typeIcons: ["folder"],
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });
});

describe("getCollectionById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when collectionId or userId is missing", async () => {
    expect(await getCollectionById("", "user-1")).toBeNull();
    expect(await getCollectionById("col-1", "")).toBeNull();
    expect(prisma.collection.findFirst).not.toHaveBeenCalled();
  });

  it("returns null when collection is not found or not owned by user", async () => {
    vi.mocked(prisma.collection.findFirst).mockResolvedValue(null);

    const result = await getCollectionById("col-missing", "user-1");

    expect(prisma.collection.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "col-missing", userId: "user-1" },
      }),
    );
    expect(result).toBeNull();
  });

  it("returns collection details and mapped DashboardItems scoped to user", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-1",
      name: "AI Workflows",
      description: "Prompt engineering templates",
      isFavorite: true,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [
        {
          item: {
            id: "item-1",
            title: "Code Review Prompt",
            contentType: "TEXT",
            content: "Review this PR...",
            description: "Thorough review checklist",
            isFavorite: true,
            isPinned: true,
            language: null,
            url: null,
            fileUrl: null,
            fileName: null,
            fileSize: null,
            createdAt: now,
            updatedAt: now,
            itemTypeId: "type-prompt",
            itemType: {
              id: "type-prompt",
              name: "prompt",
              icon: "Sparkles",
              color: "#8b5cf6",
            },
            tags: [{ name: "ai" }, { name: "review" }],
          },
        },
      ],
      _count: { items: 1 },
    } as never);

    const result = await getCollectionById("col-1", "user-1");

    expect(result).toEqual({
      id: "col-1",
      name: "AI Workflows",
      description: "Prompt engineering templates",
      isFavorite: true,
      itemCount: 1,
      accentColor: "purple",
      typeIcons: ["prompt"],
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: "item-1",
          title: "Code Review Prompt",
          contentType: "TEXT",
          content: "Review this PR...",
          description: "Thorough review checklist",
          isFavorite: true,
          isPinned: true,
          language: null,
          url: null,
          fileUrl: null,
          fileName: null,
          fileSize: null,
          createdAt: now,
          updatedAt: now,
          itemTypeId: "type-prompt",
          itemType: {
            id: "type-prompt",
            name: "prompt",
            icon: "Sparkles",
            color: "#8b5cf6",
          },
          tags: ["ai", "review"],
        },
      ],
    });
  });

  it("falls back to defaultType for accentColor and typeIcons when collection has no items", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-empty",
      name: "Starter Snippets",
      description: null,
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: "type-snippet",
      createdAt: now,
      updatedAt: now,
      defaultType: {
        name: "snippet",
        color: "#3b82f6",
        icon: "Code",
      },
      items: [],
      _count: { items: 0 },
    } as never);

    const result = await getCollectionById("col-empty", "user-1");

    expect(result).toMatchObject({
      id: "col-empty",
      itemCount: 0,
      accentColor: "blue",
      typeIcons: ["snippet"],
      items: [],
    });
  });

  it("computes dominant accentColor and distinct typeIcons across mixed item types", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    const makeItem = (id: string, typeName: string, icon: string, color: string) => ({
      item: {
        id,
        title: `Item ${id}`,
        contentType: typeName === "link" ? "URL" : "TEXT",
        content: typeName === "link" ? null : "echo hi",
        description: null,
        isFavorite: false,
        isPinned: false,
        language: typeName === "command" ? "bash" : null,
        url: typeName === "link" ? "https://example.com" : null,
        fileUrl: null,
        fileName: null,
        fileSize: null,
        createdAt: now,
        updatedAt: now,
        itemTypeId: `type-${typeName}`,
        itemType: { id: `type-${typeName}`, name: typeName, icon, color },
        tags: [],
      },
    });

    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-mixed",
      name: "DevOps",
      description: "CLI and docs",
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [
        makeItem("1", "command", "Terminal", "#f97316"),
        makeItem("2", "command", "Terminal", "#f97316"),
        makeItem("3", "link", "Link", "#10b981"),
      ],
      _count: { items: 3 },
    } as never);

    const result = await getCollectionById("col-mixed", "user-1");

    expect(result?.accentColor).toBe("orange");
    expect(result?.typeIcons).toEqual(["command", "link"]);
    expect(result?.items).toHaveLength(3);
  });
});

describe("updateCollection DB helper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when collectionId or userId is missing", async () => {
    expect(
      await updateCollection("", "user-1", { name: "Updated" }),
    ).toBeNull();
    expect(
      await updateCollection("col-1", "", { name: "Updated" }),
    ).toBeNull();
    expect(prisma.collection.findFirst).not.toHaveBeenCalled();
  });

  it("throws when name is empty or whitespace-only", async () => {
    await expect(
      updateCollection("col-1", "user-1", { name: "   " }),
    ).rejects.toThrow("Collection name is required");
    expect(prisma.collection.update).not.toHaveBeenCalled();
  });

  it("returns null when collection does not exist or belongs to another user", async () => {
    vi.mocked(prisma.collection.findFirst).mockResolvedValue(null);

    const result = await updateCollection("col-other", "user-1", {
      name: "New Name",
    });

    expect(prisma.collection.findFirst).toHaveBeenCalledWith({
      where: { id: "col-other", userId: "user-1" },
      select: { id: true },
    });
    expect(prisma.collection.update).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("updates name and description with trimming and clears empty description to null", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-1",
    } as never);
    vi.mocked(prisma.collection.update).mockResolvedValue({
      id: "col-1",
      name: "Renamed Collection",
      description: null,
      isFavorite: true,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [
        {
          item: {
            itemType: { name: "snippet", color: "#3b82f6", icon: "Code" },
          },
        },
      ],
      _count: { items: 1 },
    } as never);

    const result = await updateCollection("col-1", "user-1", {
      name: "  Renamed Collection  ",
      description: "   ",
    });

    expect(prisma.collection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "col-1" },
        data: {
          name: "Renamed Collection",
          description: null,
        },
      }),
    );
    expect(result).toEqual({
      id: "col-1",
      name: "Renamed Collection",
      description: null,
      isFavorite: true,
      itemCount: 1,
      accentColor: "blue",
      typeIcons: ["snippet"],
      createdAt: now,
      updatedAt: now,
    });
  });

  it("trims and persists a non-empty description", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-2",
    } as never);
    vi.mocked(prisma.collection.update).mockResolvedValue({
      id: "col-2",
      name: "Design Docs",
      description: "UI tokens and layout guides",
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [],
      _count: { items: 0 },
    } as never);

    const result = await updateCollection("col-2", "user-1", {
      name: "Design Docs",
      description: "  UI tokens and layout guides  ",
    });

    expect(prisma.collection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "col-2" },
        data: {
          name: "Design Docs",
          description: "UI tokens and layout guides",
        },
      }),
    );
    expect(result?.description).toBe("UI tokens and layout guides");
  });
});

describe("deleteCollection DB helper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns false when collectionId or userId is missing", async () => {
    expect(await deleteCollection("", "user-1")).toBe(false);
    expect(await deleteCollection("col-1", "")).toBe(false);
    expect(prisma.collection.deleteMany).not.toHaveBeenCalled();
  });

  it("deletes strictly scoped to userId and returns true when deleted", async () => {
    vi.mocked(prisma.collection.deleteMany).mockResolvedValue({ count: 1 });

    const result = await deleteCollection("col-1", "user-1");

    expect(prisma.collection.deleteMany).toHaveBeenCalledWith({
      where: { id: "col-1", userId: "user-1" },
    });
    expect(result).toBe(true);
  });

  it("returns false when no matching collection was deleted", async () => {
    vi.mocked(prisma.collection.deleteMany).mockResolvedValue({ count: 0 });

    const result = await deleteCollection("col-other", "user-1");

    expect(result).toBe(false);
  });
});

describe("getCollectionByIdPaginated", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when collection is not found or not owned by user", async () => {
    vi.mocked(prisma.collection.findFirst).mockResolvedValue(null);

    const result = await getCollectionByIdPaginated("col-missing", "user-1", 1, 21);

    expect(result).toBeNull();
    expect(prisma.itemCollection.findMany).not.toHaveBeenCalled();
  });

  it("fetches only the requested page of collection items using skip and take", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-1",
      name: "Large Collection",
      description: "Lots of items",
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [
        { item: { itemType: { name: "snippet", color: "#3b82f6", icon: "Code" } } },
      ],
      _count: { items: 45 },
    } as never);

    vi.mocked(prisma.itemCollection.findMany).mockResolvedValue([
      {
        item: {
          id: "item-22",
          title: "Page 2 Item",
          contentType: "TEXT",
          content: "hello",
          description: null,
          isFavorite: false,
          isPinned: false,
          language: null,
          url: null,
          fileUrl: null,
          fileName: null,
          fileSize: null,
          createdAt: now,
          updatedAt: now,
          itemTypeId: "type-snippet",
          itemType: {
            id: "type-snippet",
            name: "snippet",
            icon: "Code",
            color: "#3b82f6",
          },
          tags: [{ name: "react" }],
        },
      },
    ] as never);

    const result = await getCollectionByIdPaginated("col-1", "user-1", 2, 21);

    expect(prisma.itemCollection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          collectionId: "col-1",
          item: { userId: "user-1" },
        },
        skip: 21,
        take: 21,
      }),
    );

    expect(result?.pagination).toEqual({
      currentPage: 2,
      pageSize: 21,
      totalItems: 45,
      totalPages: 3,
      skip: 21,
      take: 21,
      hasPrevious: true,
      hasNext: true,
    });
    expect(result?.itemCount).toBe(45);
    expect(result?.items).toHaveLength(1);
    expect(result?.items[0].tags).toEqual(["react"]);
  });

  it("skips itemCollection.findMany when collection has 0 items", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-empty",
      name: "Empty",
      description: null,
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [],
      _count: { items: 0 },
    } as never);

    const result = await getCollectionByIdPaginated("col-empty", "user-1", 1, 21);

    expect(prisma.itemCollection.findMany).not.toHaveBeenCalled();
    expect(result?.items).toEqual([]);
    expect(result?.pagination.totalItems).toBe(0);
    expect(result?.pagination.totalPages).toBe(1);
  });
});

describe("getAllCollectionsPaginated", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns empty paginated result when userId is empty", async () => {
    const result = await getAllCollectionsPaginated("", 1, 21);

    expect(prisma.collection.count).not.toHaveBeenCalled();
    expect(prisma.collection.findMany).not.toHaveBeenCalled();
    expect(result.items).toEqual([]);
    expect(result.pagination.totalItems).toBe(0);
  });

  it("fetches only the requested page using skip and take", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.count).mockResolvedValue(45);
    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      {
        id: "col-22",
        name: "Page 2 Collection",
        description: null,
        isFavorite: false,
        userId: "user-1",
        defaultTypeId: null,
        createdAt: now,
        updatedAt: now,
        defaultType: null,
        items: [],
        _count: { items: 0 },
      },
    ] as never);

    const result = await getAllCollectionsPaginated("user-1", 2, 21);

    expect(prisma.collection.count).toHaveBeenCalledWith({
      where: { userId: "user-1" },
    });
    expect(prisma.collection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1" },
        orderBy: [{ isFavorite: "desc" }, { updatedAt: "desc" }],
        skip: 21,
        take: 21,
      }),
    );
    expect(result.pagination).toEqual({
      currentPage: 2,
      pageSize: 21,
      totalItems: 45,
      totalPages: 3,
      skip: 21,
      take: 21,
      hasPrevious: true,
      hasNext: true,
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe("col-22");
  });

  it("skips findMany when count is 0", async () => {
    vi.mocked(prisma.collection.count).mockResolvedValue(0);

    const result = await getAllCollectionsPaginated("user-1", 1, 21);

    expect(prisma.collection.findMany).not.toHaveBeenCalled();
    expect(result.items).toEqual([]);
    expect(result.pagination.totalItems).toBe(0);
    expect(result.pagination.totalPages).toBe(1);
  });
});

describe("toggleCollectionFavorite DB helper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when collectionId or userId is empty", async () => {
    expect(await toggleCollectionFavorite("", "user-1")).toBeNull();
    expect(await toggleCollectionFavorite("col-1", "")).toBeNull();
    expect(prisma.collection.findFirst).not.toHaveBeenCalled();
  });

  it("returns null when collection does not exist or is not owned by user", async () => {
    vi.mocked(prisma.collection.findFirst).mockResolvedValue(null);

    const result = await toggleCollectionFavorite("col-1", "user-1", true);

    expect(prisma.collection.findFirst).toHaveBeenCalledWith({
      where: { id: "col-1", userId: "user-1" },
      select: { id: true, isFavorite: true },
    });
    expect(prisma.collection.update).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it("toggles isFavorite when targetState is omitted", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-1",
      isFavorite: false,
    } as never);
    vi.mocked(prisma.collection.update).mockResolvedValue({
      id: "col-1",
      name: "React Patterns",
      description: null,
      isFavorite: true,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [],
      _count: { items: 0 },
    } as never);

    const result = await toggleCollectionFavorite("col-1", "user-1");

    expect(prisma.collection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "col-1" },
        data: { isFavorite: true },
      }),
    );
    expect(result?.isFavorite).toBe(true);
  });

  it("sets explicit targetState when provided", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findFirst).mockResolvedValue({
      id: "col-1",
      isFavorite: true,
    } as never);
    vi.mocked(prisma.collection.update).mockResolvedValue({
      id: "col-1",
      name: "React Patterns",
      description: null,
      isFavorite: false,
      userId: "user-1",
      defaultTypeId: null,
      createdAt: now,
      updatedAt: now,
      defaultType: null,
      items: [],
      _count: { items: 0 },
    } as never);

    const result = await toggleCollectionFavorite("col-1", "user-1", false);

    expect(prisma.collection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "col-1" },
        data: { isFavorite: false },
      }),
    );
    expect(result?.isFavorite).toBe(false);
  });
});

describe("getFavoriteCollections DB helper", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("queries favorited collections for user ordered by updatedAt desc", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      {
        id: "col-fav-1",
        name: "React Patterns",
        description: "Reusable hooks",
        isFavorite: true,
        userId: "user-1",
        defaultTypeId: null,
        createdAt: now,
        updatedAt: now,
        defaultType: null,
        items: [
          {
            item: {
              itemType: { name: "snippet", color: "#3b82f6", icon: "Code" },
            },
          },
        ],
        _count: { items: 1 },
      },
    ] as never);

    const collections = await getFavoriteCollections("user-1");

    expect(prisma.collection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1", isFavorite: true },
        orderBy: { updatedAt: "desc" },
      }),
    );
    expect(collections).toHaveLength(1);
    expect(collections[0].id).toBe("col-fav-1");
    expect(collections[0].isFavorite).toBe(true);
    expect(collections[0].itemCount).toBe(1);
  });
});
