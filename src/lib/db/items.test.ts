import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createItem,
  updateItem,
  getSearchableItems,
  getItemsByTypePaginated,
  getFavoriteItems,
} from "@/lib/db/items";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    itemType: {
      findFirst: vi.fn(),
    },
    tag: {
      createMany: vi.fn(),
    },
    collection: {
      findMany: vi.fn(),
    },
    itemCollection: {
      findMany: vi.fn(),
    },
    item: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/lib/storage/r2", () => ({
  deleteFromR2: vi.fn(),
}));

describe("items DB collection assignment", () => {
  const now = new Date("2026-11-26T00:00:00Z");

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createItem links deduplicated collections after verifying user ownership", async () => {
    vi.mocked(prisma.itemType.findFirst).mockResolvedValue({
      id: "type-snippet",
      name: "snippet",
      icon: "Code",
      color: "#3b82f6",
    } as never);

    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      { id: "col-1" },
      { id: "col-2" },
    ] as never);

    vi.mocked(prisma.item.create).mockResolvedValue({
      id: "item-1",
      title: "useDebounce",
      contentType: "TEXT",
      content: "export function useDebounce() {}",
      description: null,
      isFavorite: false,
      isPinned: false,
      language: "typescript",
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
      tags: [],
      collections: [
        { collection: { id: "col-1", name: "React Patterns" } },
        { collection: { id: "col-2", name: "Utilities" } },
      ],
    } as never);

    const created = await createItem("user-1", {
      type: "snippet",
      title: "useDebounce",
      content: "export function useDebounce() {}",
      language: "typescript",
      collectionIds: ["col-1", " col-2 ", "col-1"],
    });

    expect(prisma.collection.findMany).toHaveBeenCalledWith({
      where: {
        id: { in: ["col-1", "col-2"] },
        userId: "user-1",
      },
      select: { id: true },
    });

    expect(prisma.item.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          collections: {
            create: [{ collectionId: "col-1" }, { collectionId: "col-2" }],
          },
        }),
      }),
    );

    expect(created.collections).toEqual([
      { id: "col-1", name: "React Patterns" },
      { id: "col-2", name: "Utilities" },
    ]);
  });

  it("createItem throws and aborts if any collection is not owned by the user", async () => {
    vi.mocked(prisma.itemType.findFirst).mockResolvedValue({
      id: "type-snippet",
      name: "snippet",
      icon: "Code",
      color: "#3b82f6",
    } as never);

    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      { id: "col-1" },
    ] as never);

    await expect(
      createItem("user-1", {
        type: "snippet",
        title: "Unauthorized Collection Test",
        collectionIds: ["col-1", "col-other-user"],
      }),
    ).rejects.toThrow("One or more selected collections were not found");

    expect(prisma.item.create).not.toHaveBeenCalled();
  });

  it("updateItem adds new collections and removes unselected collections", async () => {
    vi.mocked(prisma.item.findFirst).mockResolvedValue({
      id: "item-1",
      userId: "user-1",
    } as never);

    vi.mocked(prisma.collection.findMany).mockResolvedValue([
      { id: "col-2" },
      { id: "col-3" },
    ] as never);

    vi.mocked(prisma.itemCollection.findMany).mockResolvedValue([
      { collectionId: "col-1" },
      { collectionId: "col-2" },
    ] as never);

    vi.mocked(prisma.item.update).mockResolvedValue({
      id: "item-1",
      title: "useDebounce",
      contentType: "TEXT",
      content: null,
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
      tags: [],
      collections: [
        { collection: { id: "col-2", name: "Utilities" } },
        { collection: { id: "col-3", name: "Hooks" } },
      ],
    } as never);

    const updated = await updateItem("item-1", "user-1", {
      collectionIds: ["col-2", "col-3"],
    });

    expect(prisma.item.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "item-1" },
        data: expect.objectContaining({
          collections: {
            deleteMany: { collectionId: { in: ["col-1"] } },
            create: [{ collectionId: "col-3" }],
          },
        }),
      }),
    );

    expect(updated?.collections).toEqual([
      { id: "col-2", name: "Utilities" },
      { id: "col-3", name: "Hooks" },
    ]);
  });

  it("updateItem leaves collections untouched when collectionIds is undefined", async () => {
    vi.mocked(prisma.item.findFirst).mockResolvedValue({
      id: "item-1",
      userId: "user-1",
    } as never);

    vi.mocked(prisma.item.update).mockResolvedValue({
      id: "item-1",
      title: "useDebounce",
      contentType: "TEXT",
      content: null,
      description: null,
      isFavorite: true,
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
      tags: [],
      collections: [{ collection: { id: "col-1", name: "React Patterns" } }],
    } as never);

    await updateItem("item-1", "user-1", { isFavorite: true });

    expect(prisma.collection.findMany).not.toHaveBeenCalled();
    expect(prisma.itemCollection.findMany).not.toHaveBeenCalled();
    expect(prisma.item.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { isFavorite: true },
      }),
    );
  });

  it("getSearchableItems returns user-scoped lightweight items with content previews", async () => {
    vi.mocked(prisma.item.findMany).mockResolvedValue([
      {
        id: "item-1",
        title: "useDebounce",
        content: "export function useDebounce() {\n  return null;\n}",
        description: "Debounce hook",
        url: null,
        fileName: null,
        itemType: {
          name: "snippet",
          icon: "Code",
          color: "#3b82f6",
        },
      },
      {
        id: "item-2",
        title: "Next.js Docs",
        content: null,
        description: null,
        url: "https://nextjs.org/docs",
        fileName: null,
        itemType: {
          name: "link",
          icon: "Link",
          color: "#10b981",
        },
      },
    ] as never);

    const results = await getSearchableItems("user-1");

    expect(prisma.item.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        title: true,
        content: true,
        description: true,
        url: true,
        fileName: true,
        itemType: {
          select: {
            name: true,
            icon: true,
            color: true,
          },
        },
      },
    });

    expect(results).toEqual([
      {
        id: "item-1",
        title: "useDebounce",
        type: "snippet",
        typeIcon: "Code",
        typeColor: "#3b82f6",
        contentPreview: "export function useDebounce() { return null; }",
      },
      {
        id: "item-2",
        title: "Next.js Docs",
        type: "link",
        typeIcon: "Link",
        typeColor: "#10b981",
        contentPreview: "https://nextjs.org/docs",
      },
    ]);
  });

  it("getSearchableItems returns empty array when userId is empty", async () => {
    const results = await getSearchableItems("");
    expect(results).toEqual([]);
    expect(prisma.item.findMany).not.toHaveBeenCalled();
  });

  it("getItemsByTypePaginated fetches only the requested page using skip and take", async () => {
    vi.mocked(prisma.item.count).mockResolvedValue(45);
    vi.mocked(prisma.item.findMany).mockResolvedValue([
      {
        id: "item-22",
        title: "Paged Snippet",
        contentType: "TEXT",
        content: "const x = 1;",
        description: "Page 2 item",
        isFavorite: false,
        isPinned: false,
        language: "typescript",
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
        tags: [{ name: "ts" }],
      },
    ] as never);

    const result = await getItemsByTypePaginated("type-snippet", "user-1", 2, 21);

    expect(prisma.item.count).toHaveBeenCalledWith({
      where: { userId: "user-1", itemTypeId: "type-snippet" },
    });
    expect(prisma.item.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1", itemTypeId: "type-snippet" },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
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
    expect(result.items[0].tags).toEqual(["ts"]);
  });

  it("getItemsByTypePaginated skips findMany when count is 0", async () => {
    vi.mocked(prisma.item.count).mockResolvedValue(0);

    const result = await getItemsByTypePaginated("type-snippet", "user-1", 1, 21);

    expect(prisma.item.findMany).not.toHaveBeenCalled();
    expect(result.items).toEqual([]);
    expect(result.pagination.totalItems).toBe(0);
    expect(result.pagination.totalPages).toBe(1);
  });

  it("getFavoriteItems queries favorited items for user and maps tags", async () => {
    const now = new Date("2026-11-26T00:00:00Z");
    vi.mocked(prisma.item.findMany).mockResolvedValue([
      {
        id: "fav-1",
        title: "Favorite Snippet",
        contentType: "TEXT",
        content: "console.log(1)",
        description: "A test snippet",
        isFavorite: true,
        isPinned: false,
        language: "typescript",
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
        tags: [{ name: "utils" }, { name: "ts" }],
      },
    ] as never);

    const items = await getFavoriteItems("user-1");

    expect(prisma.item.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1", isFavorite: true },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      }),
    );
    expect(items).toHaveLength(1);
    expect(items[0].tags).toEqual(["utils", "ts"]);
    expect(items[0].isFavorite).toBe(true);
  });
});
