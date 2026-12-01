import { describe, it, expect, vi, beforeEach } from "vitest";
import { getGlobalSearchData } from "@/lib/db/search";
import { getSearchableItems } from "@/lib/db/items";
import { getAllCollections } from "@/lib/db/collections";

vi.mock("@/lib/db/items", () => ({
  getSearchableItems: vi.fn(),
}));

vi.mock("@/lib/db/collections", () => ({
  getAllCollections: vi.fn(),
}));

describe("getGlobalSearchData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches searchable items and collections in parallel and maps collection fields", async () => {
    const now = new Date("2026-12-01T00:00:00Z");

    vi.mocked(getSearchableItems).mockResolvedValue([
      {
        id: "item-1",
        title: "Git Undo",
        type: "command",
        typeIcon: "Terminal",
        typeColor: "#f97316",
        contentPreview: "git reset --soft HEAD~1",
      },
    ]);

    vi.mocked(getAllCollections).mockResolvedValue([
      {
        id: "col-1",
        name: "Terminal Commands",
        description: "Useful CLI shortcuts",
        isFavorite: true,
        itemCount: 5,
        accentColor: "orange",
        typeIcons: ["command"],
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const result = await getGlobalSearchData("user-1");

    expect(getSearchableItems).toHaveBeenCalledWith("user-1");
    expect(getAllCollections).toHaveBeenCalledWith("user-1");
    expect(result).toEqual({
      items: [
        {
          id: "item-1",
          title: "Git Undo",
          type: "command",
          typeIcon: "Terminal",
          typeColor: "#f97316",
          contentPreview: "git reset --soft HEAD~1",
        },
      ],
      collections: [
        {
          id: "col-1",
          name: "Terminal Commands",
          itemCount: 5,
        },
      ],
    });
  });

  it("returns empty items and collections when userId is empty", async () => {
    const result = await getGlobalSearchData("");

    expect(result).toEqual({
      items: [],
      collections: [],
    });
    expect(getSearchableItems).not.toHaveBeenCalled();
    expect(getAllCollections).not.toHaveBeenCalled();
  });
});
