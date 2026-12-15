import { prisma } from "@/lib/prisma";
import { deleteFromR2 } from "@/lib/storage/r2";
import { getDefaultUserId } from "@/lib/db/collections";
import {
  ItemTypeInfo,
  normalizeItemTypeSlug,
  formatItemTypeTitle,
  getItemTypeDescription,
  buildContentPreview,
} from "@/lib/item-utils";
import {
  DASHBOARD_RECENT_ITEMS_LIMIT,
  ITEMS_PER_PAGE,
  PaginatedResult,
  getPaginationInfo,
} from "@/lib/pagination";

export type { ItemTypeInfo };
export { normalizeItemTypeSlug, formatItemTypeTitle, getItemTypeDescription };

export interface SidebarItemType {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
}

export interface SidebarCollection {
  id: string;
  name: string;
  isFavorite: boolean;
  itemCount: number;
  dominantColor: string;
  dominantTypeName: string | null;
  updatedAt: Date;
}

export interface SidebarUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  isPro: boolean;
}

export interface SidebarData {
  itemTypes: SidebarItemType[];
  collections: SidebarCollection[];
  user: SidebarUser | null;
}

export interface DashboardItem {
  id: string;
  title: string;
  contentType: string;
  content: string | null;
  description: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  language: string | null;
  url: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  createdAt: Date;
  updatedAt: Date;
  itemTypeId: string;
  itemType: ItemTypeInfo;
  tags: string[];
}

export interface ItemDetailCollection {
  id: string;
  name: string;
}

export interface ItemDetail {
  id: string;
  title: string;
  contentType: string;
  content: string | null;
  description: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  language: string | null;
  url: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  createdAt: Date;
  updatedAt: Date;
  itemTypeId: string;
  itemType: ItemTypeInfo;
  tags: string[];
  collections: ItemDetailCollection[];
}

export interface SearchableItem {
  id: string;
  title: string;
  type: string;
  typeIcon: string;
  typeColor: string;
  contentPreview: string | null;
}

/**
 * Fetches lightweight searchable items for a user's global command palette.
 */
export async function getSearchableItems(
  userId: string,
): Promise<SearchableItem[]> {
  if (!userId) {
    return [];
  }

  const items = await prisma.item.findMany({
    where: {
      userId,
    },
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

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    type: item.itemType.name,
    typeIcon: item.itemType.icon,
    typeColor: item.itemType.color,
    contentPreview: buildContentPreview({
      content: item.content,
      description: item.description,
      url: item.url,
      fileName: item.fileName,
    }),
  }));
}

/**
 * Fetches all pinned items for a given user ordered by newest first.
 */
export async function getDashboardPinnedItems(
  userId?: string,
): Promise<DashboardItem[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const items = await prisma.item.findMany({
    where: {
      userId: targetUserId,
      isPinned: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    contentType: item.contentType,
    content: item.content,
    description: item.description,
    isFavorite: item.isFavorite,
    isPinned: item.isPinned,
    language: item.language,
    url: item.url,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    itemTypeId: item.itemTypeId,
    itemType: item.itemType,
    tags: item.tags.map((tag) => tag.name),
  }));
}

/**
 * Fetches all favorited items for a given user ordered by pinned first, then newest first.
 */
export async function getFavoriteItems(
  userId?: string,
): Promise<DashboardItem[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const items = await prisma.item.findMany({
    where: {
      userId: targetUserId,
      isFavorite: true,
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    contentType: item.contentType,
    content: item.content,
    description: item.description,
    isFavorite: item.isFavorite,
    isPinned: item.isPinned,
    language: item.language,
    url: item.url,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    itemTypeId: item.itemTypeId,
    itemType: item.itemType,
    tags: item.tags.map((tag) => tag.name),
  }));
}

/**
 * Fetches recent items for the dashboard (up to `limit` items, default 10) ordered by newest first.
 */
export async function getDashboardRecentItems(
  userId?: string,
  limit: number = DASHBOARD_RECENT_ITEMS_LIMIT,
): Promise<DashboardItem[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const safeLimit =
    typeof limit === "number" && Number.isFinite(limit) && limit > 0
      ? Math.min(Math.floor(limit), 100)
      : DASHBOARD_RECENT_ITEMS_LIMIT;

  const items = await prisma.item.findMany({
    where: {
      userId: targetUserId,
    },
    take: safeLimit,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    contentType: item.contentType,
    content: item.content,
    description: item.description,
    isFavorite: item.isFavorite,
    isPinned: item.isPinned,
    language: item.language,
    url: item.url,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    itemTypeId: item.itemTypeId,
    itemType: item.itemType,
    tags: item.tags.map((tag) => tag.name),
  }));
}

/**
 * Fetches all system item types (and custom types) along with the active user's item count per type.
 */
export async function getSidebarItemTypes(
  userId?: string,
): Promise<SidebarItemType[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const [itemTypes, itemCounts] = await Promise.all([
    prisma.itemType.findMany({
      where: {
        OR: [{ isSystem: true }, { userId: targetUserId }],
      },
      orderBy: { id: "asc" },
    }),
    prisma.item.groupBy({
      by: ["itemTypeId"],
      where: { userId: targetUserId },
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(
    itemCounts.map((c) => [c.itemTypeId, c._count._all]),
  );

  return itemTypes.map((type) => ({
    id: type.id,
    name: type.name,
    icon: type.icon,
    color: type.color,
    count: countMap.get(type.id) ?? 0,
  }));
}

/**
 * Fetches user collections for the sidebar with dominant item type colors and item counts.
 */
export async function getSidebarCollections(
  userId?: string,
): Promise<SidebarCollection[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const collections = await prisma.collection.findMany({
    where: {
      userId: targetUserId,
    },
    take: 20,
    orderBy: [{ isFavorite: "desc" }, { updatedAt: "desc" }],
    include: {
      defaultType: {
        select: {
          name: true,
          color: true,
        },
      },
      items: {
        take: 20,
        select: {
          item: {
            select: {
              itemType: {
                select: {
                  name: true,
                  color: true,
                },
              },
            },
          },
        },
      },
      _count: {
        select: {
          items: true,
        },
      },
    },
  });

  return collections.map((col) => {
    const typeCountMap = new Map<string, { count: number; color: string }>();

    for (const itemRel of col.items) {
      const typeName = itemRel.item.itemType.name.toLowerCase();
      const color = itemRel.item.itemType.color;
      const current = typeCountMap.get(typeName) || { count: 0, color };
      typeCountMap.set(typeName, { count: current.count + 1, color });
    }

    let dominantTypeName: string | null = null;
    let dominantColor = "#6b7280"; // neutral default
    let maxCount = 0;

    for (const [typeName, info] of typeCountMap.entries()) {
      if (info.count > maxCount) {
        maxCount = info.count;
        dominantTypeName = typeName;
        dominantColor = info.color;
      }
    }

    if (!dominantTypeName && col.defaultType) {
      dominantTypeName = col.defaultType.name.toLowerCase();
      dominantColor = col.defaultType.color;
    }

    return {
      id: col.id,
      name: col.name,
      isFavorite: col.isFavorite,
      itemCount: col._count.items,
      dominantColor,
      dominantTypeName,
      updatedAt: col.updatedAt,
    };
  });
}

/**
 * Fetches user profile for the sidebar footer.
 */
export async function getSidebarUser(
  userId?: string,
): Promise<SidebarUser | null> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      isPro: true,
    },
  });

  return user;
}

/**
 * Composite query fetching all sidebar data concurrently in parallel.
 */
export async function getSidebarData(userId?: string): Promise<SidebarData> {
  if (!userId) {
    return {
      itemTypes: [],
      collections: [],
      user: null,
    };
  }

  const [itemTypes, collections, user] = await Promise.all([
    getSidebarItemTypes(userId),
    getSidebarCollections(userId),
    getSidebarUser(userId),
  ]);

  return {
    itemTypes,
    collections,
    user,
  };
}

/**
 * Fetches an item type definition by slug or name (supports both singular and plural forms).
 */
export async function getItemTypeBySlug(
  slug: string,
  userId?: string | null,
): Promise<ItemTypeInfo | null> {
  const targetUserId = userId || (await getDefaultUserId());
  const normalized = normalizeItemTypeSlug(slug);
  const raw = slug.trim().toLowerCase();

  const itemType = await prisma.itemType.findFirst({
    where: {
      OR: [
        { name: { equals: normalized, mode: "insensitive" } },
        { name: { equals: raw, mode: "insensitive" } },
      ],
      AND: [
        {
          OR: [
            { isSystem: true },
            ...(targetUserId ? [{ userId: targetUserId }] : []),
          ],
        },
      ],
    },
    select: {
      id: true,
      name: true,
      icon: true,
      color: true,
    },
  });

  return itemType;
}

/**
 * Fetches all items belonging to a specific item type for a user, ordered pinned first then newest first.
 */
export async function getItemsByType(
  itemTypeId: string,
  userId?: string | null,
): Promise<DashboardItem[]> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return [];
  }

  const items = await prisma.item.findMany({
    where: {
      userId: targetUserId,
      itemTypeId: itemTypeId,
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    title: item.title,
    contentType: item.contentType,
    content: item.content,
    description: item.description,
    isFavorite: item.isFavorite,
    isPinned: item.isPinned,
    language: item.language,
    url: item.url,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    itemTypeId: item.itemTypeId,
    itemType: item.itemType,
    tags: item.tags.map((tag) => tag.name),
  }));
}

/**
 * Fetches a single page of items belonging to a specific item type for a user,
 * ordered pinned first then newest first. Counts total items first so only the requested page is fetched.
 */
export async function getItemsByTypePaginated(
  itemTypeId: string,
  userId: string | null | undefined,
  page: number = 1,
  pageSize: number = ITEMS_PER_PAGE,
): Promise<PaginatedResult<DashboardItem>> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId) {
    return {
      items: [],
      pagination: getPaginationInfo(0, 1, pageSize),
    };
  }

  const where = {
    userId: targetUserId,
    itemTypeId,
  };

  const totalItems = await prisma.item.count({ where });
  const pagination = getPaginationInfo(totalItems, page, pageSize);

  if (totalItems === 0) {
    return {
      items: [],
      pagination,
    };
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    skip: pagination.skip,
    take: pagination.take,
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
    },
  });

  return {
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      contentType: item.contentType,
      content: item.content,
      description: item.description,
      isFavorite: item.isFavorite,
      isPinned: item.isPinned,
      language: item.language,
      url: item.url,
      fileUrl: item.fileUrl,
      fileName: item.fileName,
      fileSize: item.fileSize,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      itemTypeId: item.itemTypeId,
      itemType: item.itemType,
      tags: item.tags.map((tag) => tag.name),
    })),
    pagination,
  };
}

/**
 * Fetches a single item's full detail by its ID, scoped to the specified user.
 */
export async function getItemById(
  id: string,
  userId?: string | null,
): Promise<ItemDetail | null> {
  const targetUserId = userId || (await getDefaultUserId());

  if (!targetUserId || !id) {
    return null;
  }

  const item = await prisma.item.findFirst({
    where: {
      id: id,
      userId: targetUserId,
    },
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
      collections: {
        select: {
          collection: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!item) {
    return null;
  }

  return {
    id: item.id,
    title: item.title,
    contentType: item.contentType,
    content: item.content,
    description: item.description,
    isFavorite: item.isFavorite,
    isPinned: item.isPinned,
    language: item.language,
    url: item.url,
    fileUrl: item.fileUrl,
    fileName: item.fileName,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    itemTypeId: item.itemTypeId,
    itemType: item.itemType,
    tags: item.tags.map((tag) => tag.name),
    collections: item.collections.map((c) => ({
      id: c.collection.id,
      name: c.collection.name,
    })),
  };
}

export interface UpdateItemData {
  title?: string;
  description?: string | null;
  content?: string | null;
  url?: string | null;
  language?: string | null;
  tags?: string[];
  collectionIds?: string[];
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  isFavorite?: boolean;
  isPinned?: boolean;
}

/**
 * Deduplicates collection IDs and verifies that every collection belongs to the user.
 */
async function normalizeAndVerifyCollectionIds(
  userId: string,
  collectionIds: string[],
): Promise<string[]> {
  const cleanIds = Array.from(
    new Set(collectionIds.map((cid) => cid.trim()).filter((cid) => cid.length > 0)),
  );

  if (cleanIds.length === 0) {
    return [];
  }

  const ownedCollections = await prisma.collection.findMany({
    where: {
      id: { in: cleanIds },
      userId,
    },
    select: { id: true },
  });

  if (ownedCollections.length !== cleanIds.length) {
    throw new Error(
      "One or more selected collections were not found or do not belong to you.",
    );
  }

  return cleanIds;
}

/**
 * Updates an item's details, tags, collections, and timestamps, scoped to the specified user.
 * Disconnects existing tags and reconnects/creates new ones.
 * Syncs collection memberships when collectionIds is provided.
 * Returns the updated ItemDetail.
 */
export async function updateItem(
  id: string,
  userId: string,
  data: UpdateItemData,
): Promise<ItemDetail | null> {
  if (!id || !userId) {
    return null;
  }

  // Ensure item exists and belongs to user
  const existingItem = await prisma.item.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!existingItem) {
    return null;
  }

  const cleanTagNames =
    data.tags !== undefined
      ? Array.from(
          new Set(
            data.tags
              .map((t) => t.trim())
              .filter((t) => t.length > 0),
          ),
        )
      : undefined;

  if (cleanTagNames && cleanTagNames.length > 0) {
    await prisma.tag.createMany({
      data: cleanTagNames.map((name) => ({ name })),
      skipDuplicates: true,
    });
  }

  let collectionUpdateData:
    | {
        deleteMany?: { collectionId: { in: string[] } };
        create?: { collectionId: string }[];
      }
    | undefined;

  if (data.collectionIds !== undefined) {
    const cleanCollectionIds = await normalizeAndVerifyCollectionIds(
      userId,
      data.collectionIds,
    );

    const existingMemberships = await prisma.itemCollection.findMany({
      where: { itemId: id },
      select: { collectionId: true },
    });
    const existingIds = new Set(existingMemberships.map((m) => m.collectionId));
    const targetIds = new Set(cleanCollectionIds);

    const toAdd = cleanCollectionIds.filter((cid) => !existingIds.has(cid));
    const toRemove = Array.from(existingIds).filter((cid) => !targetIds.has(cid));

    if (toAdd.length > 0 || toRemove.length > 0) {
      collectionUpdateData = {
        ...(toRemove.length > 0
          ? { deleteMany: { collectionId: { in: toRemove } } }
          : {}),
        ...(toAdd.length > 0
          ? {
              create: toAdd.map((collectionId) => ({
                collectionId,
              })),
            }
          : {}),
      };
    }
  }

  const updatedItem = await prisma.item.update({
    where: {
      id,
    },
    data: {
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.description !== undefined
        ? { description: data.description?.trim() || null }
        : {}),
      ...(data.content !== undefined ? { content: data.content } : {}),
      ...(data.url !== undefined ? { url: data.url?.trim() || null } : {}),
      ...(data.language !== undefined
        ? { language: data.language?.trim() || null }
        : {}),
      ...(data.fileUrl !== undefined
        ? { fileUrl: data.fileUrl?.trim() || null }
        : {}),
      ...(data.fileName !== undefined
        ? { fileName: data.fileName?.trim() || null }
        : {}),
      ...(data.fileSize !== undefined
        ? { fileSize: data.fileSize || null }
        : {}),
      ...(data.isFavorite !== undefined
        ? { isFavorite: data.isFavorite }
        : {}),
      ...(data.isPinned !== undefined
        ? { isPinned: data.isPinned }
        : {}),
      ...(cleanTagNames !== undefined
        ? {
            tags: {
              set: cleanTagNames.map((name) => ({ name })),
            },
          }
        : {}),
      ...(collectionUpdateData ? { collections: collectionUpdateData } : {}),
    },
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
      collections: {
        select: {
          collection: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return {
    id: updatedItem.id,
    title: updatedItem.title,
    contentType: updatedItem.contentType,
    content: updatedItem.content,
    description: updatedItem.description,
    isFavorite: updatedItem.isFavorite,
    isPinned: updatedItem.isPinned,
    language: updatedItem.language,
    url: updatedItem.url,
    fileUrl: updatedItem.fileUrl,
    fileName: updatedItem.fileName,
    fileSize: updatedItem.fileSize,
    createdAt: updatedItem.createdAt,
    updatedAt: updatedItem.updatedAt,
    itemTypeId: updatedItem.itemTypeId,
    itemType: updatedItem.itemType,
    tags: updatedItem.tags.map((tag) => tag.name),
    collections: updatedItem.collections.map((c) => ({
      id: c.collection.id,
      name: c.collection.name,
    })),
  };
}

/**
 * Deletes an item by its ID, scoped to the specified user.
 * Returns true if successfully deleted, false if item not found or does not belong to user.
 */
export async function deleteItem(
  id: string,
  userId: string,
): Promise<boolean> {
  if (!id || !userId) {
    return false;
  }

  // Ensure item exists and belongs to user
  const existingItem = await prisma.item.findFirst({
    where: {
      id,
      userId,
    },
    select: {
      id: true,
      fileUrl: true,
    },
  });

  if (!existingItem) {
    return false;
  }

  await prisma.item.delete({
    where: {
      id,
    },
  });

  if (existingItem.fileUrl) {
    try {
      await deleteFromR2(existingItem.fileUrl);
    } catch (err) {
      console.error("Failed to delete file from Cloudflare R2 on item delete:", err);
    }
  }

  return true;
}

export interface CreateItemData {
  type: string;
  title: string;
  description?: string | null;
  content?: string | null;
  url?: string | null;
  language?: string | null;
  tags?: string[];
  collectionIds?: string[];
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  isFavorite?: boolean;
  isPinned?: boolean;
}

/**
 * Creates a new item in the database, connecting or creating tags,
 * linking selected collections, and linking to the resolved item type.
 * Returns the created ItemDetail.
 */
export async function createItem(
  userId: string,
  data: CreateItemData,
): Promise<ItemDetail> {
  if (!userId) {
    throw new Error("User ID is required to create an item.");
  }

  const normalizedType = normalizeItemTypeSlug(data.type);
  const rawType = data.type.trim().toLowerCase();

  const itemType = await prisma.itemType.findFirst({
    where: {
      OR: [
        { name: { equals: normalizedType, mode: "insensitive" } },
        { name: { equals: rawType, mode: "insensitive" } },
      ],
      AND: [
        {
          OR: [{ isSystem: true }, { userId }],
        },
      ],
    },
    select: {
      id: true,
      name: true,
      icon: true,
      color: true,
    },
  });

  if (!itemType) {
    throw new Error(`Item type '${data.type}' not found.`);
  }

  const cleanTagNames =
    data.tags !== undefined
      ? Array.from(
          new Set(
            data.tags
              .map((t) => t.trim())
              .filter((t) => t.length > 0),
          ),
        )
      : [];

  if (cleanTagNames.length > 0) {
    await prisma.tag.createMany({
      data: cleanTagNames.map((name) => ({ name })),
      skipDuplicates: true,
    });
  }

  const cleanCollectionIds =
    data.collectionIds !== undefined && data.collectionIds.length > 0
      ? await normalizeAndVerifyCollectionIds(userId, data.collectionIds)
      : [];

  let contentType: "TEXT" | "FILE" | "URL" = "TEXT";
  if (normalizedType === "link") {
    contentType = "URL";
  } else if (normalizedType === "file" || normalizedType === "image") {
    contentType = "FILE";
  }

  const createdItem = await prisma.item.create({
    data: {
      userId,
      itemTypeId: itemType.id,
      title: data.title.trim(),
      description: data.description?.trim() || null,
      contentType,
      content: contentType === "TEXT" ? data.content || null : null,
      url: contentType === "URL" ? data.url?.trim() || null : null,
      language: contentType === "TEXT" ? data.language?.trim() || null : null,
      fileUrl: contentType === "FILE" ? data.fileUrl?.trim() || null : null,
      fileName: contentType === "FILE" ? data.fileName?.trim() || null : null,
      fileSize: contentType === "FILE" ? data.fileSize || null : null,
      ...(cleanTagNames.length > 0
        ? {
            tags: {
              connect: cleanTagNames.map((name) => ({ name })),
            },
          }
        : {}),
      ...(cleanCollectionIds.length > 0
        ? {
            collections: {
              create: cleanCollectionIds.map((collectionId) => ({
                collectionId,
              })),
            },
          }
        : {}),
    },
    include: {
      itemType: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
      tags: {
        select: {
          name: true,
        },
      },
      collections: {
        select: {
          collection: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return {
    id: createdItem.id,
    title: createdItem.title,
    contentType: createdItem.contentType,
    content: createdItem.content,
    description: createdItem.description,
    isFavorite: createdItem.isFavorite,
    isPinned: createdItem.isPinned,
    language: createdItem.language,
    url: createdItem.url,
    fileUrl: createdItem.fileUrl,
    fileName: createdItem.fileName,
    fileSize: createdItem.fileSize,
    createdAt: createdItem.createdAt,
    updatedAt: createdItem.updatedAt,
    itemTypeId: createdItem.itemTypeId,
    itemType: createdItem.itemType,
    tags: createdItem.tags.map((tag) => tag.name),
    collections: createdItem.collections.map((c) => ({
      id: c.collection.id,
      name: c.collection.name,
    })),
  };
}

