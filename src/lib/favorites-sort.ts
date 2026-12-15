import { DashboardCollection } from "@/lib/db/collections";
import { DashboardItem } from "@/lib/db/items";

export type FavoriteSortBy = "name" | "date" | "type";
export type CollectionSortBy = "name" | "date" | "items";
export type SortDirection = "asc" | "desc";

/**
 * Returns the natural default sort direction for a given item sort field.
 */
export function getDefaultSortDirection(sortBy: FavoriteSortBy): SortDirection {
  return sortBy === "date" ? "desc" : "asc";
}

/**
 * Returns the natural default sort direction for a given collection sort field.
 */
export function getDefaultCollectionSortDirection(
  sortBy: CollectionSortBy,
): SortDirection {
  return sortBy === "name" ? "asc" : "desc";
}

/**
 * Returns a new array of items sorted client-side by name, date, or item type.
 */
export function sortFavoriteItems(
  items: DashboardItem[],
  sortBy: FavoriteSortBy,
  direction: SortDirection,
): DashboardItem[] {
  const factor = direction === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    if (sortBy === "name") {
      const titleCmp = a.title.localeCompare(b.title, undefined, {
        sensitivity: "base",
      });
      if (titleCmp !== 0) {
        return titleCmp * factor;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    if (sortBy === "type") {
      const typeA = a.itemType?.name ?? "";
      const typeB = b.itemType?.name ?? "";
      const typeCmp = typeA.localeCompare(typeB, undefined, {
        sensitivity: "base",
      });
      if (typeCmp !== 0) {
        return typeCmp * factor;
      }
      return a.title.localeCompare(b.title, undefined, {
        sensitivity: "base",
      });
    }

    // sortBy === "date"
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    if (timeA !== timeB) {
      return (timeA - timeB) * factor;
    }
    return a.title.localeCompare(b.title, undefined, {
      sensitivity: "base",
    });
  });
}

/**
 * Returns a new array of collections sorted client-side by name, date, or item count.
 */
export function sortFavoriteCollections(
  collections: DashboardCollection[],
  sortBy: CollectionSortBy,
  direction: SortDirection,
): DashboardCollection[] {
  const factor = direction === "asc" ? 1 : -1;

  return [...collections].sort((a, b) => {
    if (sortBy === "name") {
      const nameCmp = a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      });
      if (nameCmp !== 0) {
        return nameCmp * factor;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }

    if (sortBy === "items") {
      if (a.itemCount !== b.itemCount) {
        return (a.itemCount - b.itemCount) * factor;
      }
      return a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      });
    }

    // sortBy === "date"
    const timeA = new Date(a.updatedAt).getTime();
    const timeB = new Date(b.updatedAt).getTime();
    if (timeA !== timeB) {
      return (timeA - timeB) * factor;
    }
    return a.name.localeCompare(b.name, undefined, {
      sensitivity: "base",
    });
  });
}
