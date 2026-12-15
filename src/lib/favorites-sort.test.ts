import { describe, expect, it } from "vitest";
import { DashboardCollection } from "@/lib/db/collections";
import { DashboardItem } from "@/lib/db/items";
import {
  getDefaultCollectionSortDirection,
  getDefaultSortDirection,
  sortFavoriteCollections,
  sortFavoriteItems,
} from "@/lib/favorites-sort";

function makeItem(
  overrides: Partial<DashboardItem> & { id: string; title: string },
): DashboardItem {
  return {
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
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    itemTypeId: "type-snippet",
    itemType: {
      id: "type-snippet",
      name: "snippet",
      icon: "Code",
      color: "#3b82f6",
    },
    tags: [],
    ...overrides,
  };
}

describe("getDefaultSortDirection", () => {
  it("defaults date to desc and name/type to asc", () => {
    expect(getDefaultSortDirection("date")).toBe("desc");
    expect(getDefaultSortDirection("name")).toBe("asc");
    expect(getDefaultSortDirection("type")).toBe("asc");
  });
});

describe("sortFavoriteItems", () => {
  const items: DashboardItem[] = [
    makeItem({
      id: "1",
      title: "Zebra Hook",
      createdAt: new Date("2026-03-01T00:00:00Z"),
      itemType: { id: "t1", name: "snippet", icon: "Code", color: "#3b82f6" },
    }),
    makeItem({
      id: "2",
      title: "alpha prompt",
      createdAt: new Date("2026-01-15T00:00:00Z"),
      itemType: {
        id: "t2",
        name: "prompt",
        icon: "Sparkles",
        color: "#a855f7",
      },
    }),
    makeItem({
      id: "3",
      title: "Beta Command",
      createdAt: new Date("2026-02-10T00:00:00Z"),
      itemType: {
        id: "t3",
        name: "command",
        icon: "Terminal",
        color: "#f97316",
      },
    }),
  ];

  it("does not mutate the input array", () => {
    const copy = [...items];
    sortFavoriteItems(items, "name", "asc");
    expect(items.map((i) => i.id)).toEqual(copy.map((i) => i.id));
  });

  it("sorts by name ascending and descending case-insensitively", () => {
    const asc = sortFavoriteItems(items, "name", "asc");
    expect(asc.map((i) => i.id)).toEqual(["2", "3", "1"]);

    const desc = sortFavoriteItems(items, "name", "desc");
    expect(desc.map((i) => i.id)).toEqual(["1", "3", "2"]);
  });

  it("sorts by date descending (newest first) and ascending (oldest first)", () => {
    const desc = sortFavoriteItems(items, "date", "desc");
    expect(desc.map((i) => i.id)).toEqual(["1", "3", "2"]);

    const asc = sortFavoriteItems(items, "date", "asc");
    expect(asc.map((i) => i.id)).toEqual(["2", "3", "1"]);
  });

  it("sorts by item type ascending and descending", () => {
    const asc = sortFavoriteItems(items, "type", "asc");
    // command, prompt, snippet
    expect(asc.map((i) => i.id)).toEqual(["3", "2", "1"]);

    const desc = sortFavoriteItems(items, "type", "desc");
    // snippet, prompt, command
    expect(desc.map((i) => i.id)).toEqual(["1", "2", "3"]);
  });

  it("breaks ties by title when item types are identical", () => {
    const sameTypeItems = [
      makeItem({
        id: "a",
        title: "Second Snippet",
        itemType: { id: "t1", name: "snippet", icon: "Code", color: "#3b82f6" },
      }),
      makeItem({
        id: "b",
        title: "First Snippet",
        itemType: { id: "t1", name: "snippet", icon: "Code", color: "#3b82f6" },
      }),
    ];

    const sorted = sortFavoriteItems(sameTypeItems, "type", "asc");
    expect(sorted.map((i) => i.id)).toEqual(["b", "a"]);
  });
});

function makeCollection(
  overrides: Partial<DashboardCollection> & { id: string; name: string },
): DashboardCollection {
  return {
    description: null,
    isFavorite: true,
    itemCount: 0,
    accentColor: "blue",
    typeIcons: [],
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

describe("getDefaultCollectionSortDirection", () => {
  it("defaults name to asc and date/items to desc", () => {
    expect(getDefaultCollectionSortDirection("name")).toBe("asc");
    expect(getDefaultCollectionSortDirection("date")).toBe("desc");
    expect(getDefaultCollectionSortDirection("items")).toBe("desc");
  });
});

describe("sortFavoriteCollections", () => {
  const collections: DashboardCollection[] = [
    makeCollection({
      id: "c1",
      name: "Zebra Utils",
      itemCount: 3,
      updatedAt: new Date("2026-03-01T00:00:00Z"),
    }),
    makeCollection({
      id: "c2",
      name: "alpha patterns",
      itemCount: 12,
      updatedAt: new Date("2026-01-15T00:00:00Z"),
    }),
    makeCollection({
      id: "c3",
      name: "Beta Prompts",
      itemCount: 7,
      updatedAt: new Date("2026-02-10T00:00:00Z"),
    }),
  ];

  it("does not mutate the input array", () => {
    const copy = [...collections];
    sortFavoriteCollections(collections, "name", "asc");
    expect(collections.map((c) => c.id)).toEqual(copy.map((c) => c.id));
  });

  it("sorts collections by name ascending and descending case-insensitively", () => {
    expect(
      sortFavoriteCollections(collections, "name", "asc").map((c) => c.id),
    ).toEqual(["c2", "c3", "c1"]);
    expect(
      sortFavoriteCollections(collections, "name", "desc").map((c) => c.id),
    ).toEqual(["c1", "c3", "c2"]);
  });

  it("sorts collections by date descending and ascending", () => {
    expect(
      sortFavoriteCollections(collections, "date", "desc").map((c) => c.id),
    ).toEqual(["c1", "c3", "c2"]);
    expect(
      sortFavoriteCollections(collections, "date", "asc").map((c) => c.id),
    ).toEqual(["c2", "c3", "c1"]);
  });

  it("sorts collections by item count descending and ascending", () => {
    expect(
      sortFavoriteCollections(collections, "items", "desc").map((c) => c.id),
    ).toEqual(["c2", "c3", "c1"]);
    expect(
      sortFavoriteCollections(collections, "items", "asc").map((c) => c.id),
    ).toEqual(["c1", "c3", "c2"]);
  });
});
