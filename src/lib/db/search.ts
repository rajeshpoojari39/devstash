import { cache } from "react";
import { getAllCollections } from "@/lib/db/collections";
import { getSearchableItems, type SearchableItem } from "@/lib/db/items";

export type { SearchableItem };

export interface SearchableCollection {
  id: string;
  name: string;
  itemCount: number;
}

export interface GlobalSearchData {
  items: SearchableItem[];
  collections: SearchableCollection[];
}

/**
 * Fetches all user-scoped searchable items and collections for the global command palette.
 * Reuses existing data fetching helpers and is memoized per request via `React.cache`.
 */
export const getGlobalSearchData = cache(
  async (userId: string): Promise<GlobalSearchData> => {
    if (!userId) {
      return {
        items: [],
        collections: [],
      };
    }

    const [items, collections] = await Promise.all([
      getSearchableItems(userId),
      getAllCollections(userId),
    ]);

    return {
      items,
      collections: collections.map((collection) => ({
        id: collection.id,
        name: collection.name,
        itemCount: collection.itemCount,
      })),
    };
  },
);
