"use server";

import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateInput, safeRevalidatePaths } from "@/lib/actions";
import {
  createItem as createItemInDb,
  updateItem as updateItemInDb,
  deleteItem as deleteItemInDb,
  ItemDetail,
} from "@/lib/db/items";
import {
  createItemSchema,
  CreateItemInput,
  updateItemSchema,
  UpdateItemInput,
} from "@/lib/validations/item";
import { canCreateItem } from "@/lib/usage-limits";
import type { ActionResult } from "@/types/action";

const ITEM_REVALIDATE_PATHS = ["/dashboard", "/items", "/collections"];

/**
 * Server action to create a new item.
 * Validates inputs with Zod, checks session, creates the item in the database,
 * and revalidates relevant paths.
 */
export async function createItem(
  data: CreateItemInput,
): Promise<ActionResult<ItemDetail>> {
  try {
    // 1. Validate payload with Zod
    const validation = validateInput(
      createItemSchema,
      data,
      "Invalid item payload.",
    );
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // 2. Authenticate session
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to create items.",
      };
    }

    // 3. Enforce Free/Pro tier gating
    const validatedData = validation.data;
    const entitlement = await canCreateItem(userId, validatedData.type);
    if (!entitlement.allowed) {
      return {
        success: false,
        error:
          entitlement.reason ??
          "Upgrade to DevStash Pro to create this item.",
      };
    }

    // 4. Create in database
    const created = await createItemInDb(userId, {
      type: validatedData.type,
      title: validatedData.title,
      description: validatedData.description,
      content: validatedData.content,
      url: validatedData.url,
      language: validatedData.language,
      tags: validatedData.tags,
      ...(validatedData.collectionIds !== undefined
        ? { collectionIds: validatedData.collectionIds }
        : {}),
      fileUrl: validatedData.fileUrl,
      fileName: validatedData.fileName,
      fileSize: validatedData.fileSize,
      isFavorite: validatedData.isFavorite,
      isPinned: validatedData.isPinned,
    });

    safeRevalidatePaths([
      "/dashboard",
      "/items",
      `/items/${validatedData.type}`,
      "/collections",
    ]);

    return {
      success: true,
      data: created,
    };
  } catch (error) {
    console.error("Error in createItem server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while creating the item.",
    };
  }
}

/**
 * Server action to update an existing item's details.
 * Validates inputs with Zod, checks session and ownership, and updates the database.
 */
export async function updateItem(
  itemId: string,
  data: UpdateItemInput,
): Promise<ActionResult<ItemDetail>> {
  try {
    if (!itemId || typeof itemId !== "string") {
      return {
        success: false,
        error: "Item ID is required.",
      };
    }

    // 1. Validate payload with Zod
    const validation = validateInput(
      updateItemSchema,
      data,
      "Invalid update payload.",
    );
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // 2. Authenticate session
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to update items.",
      };
    }

    // 3. Update in database
    const validatedData = validation.data;
    const updated = await updateItemInDb(itemId, userId, {
      title: validatedData.title,
      description: validatedData.description,
      content: validatedData.content,
      url: validatedData.url,
      language: validatedData.language,
      tags: validatedData.tags,
      ...(validatedData.collectionIds !== undefined
        ? { collectionIds: validatedData.collectionIds }
        : {}),
      fileUrl: validatedData.fileUrl,
      fileName: validatedData.fileName,
      fileSize: validatedData.fileSize,
    });

    if (!updated) {
      return {
        success: false,
        error: "Item not found or you do not have permission to edit it.",
      };
    }

    safeRevalidatePaths(ITEM_REVALIDATE_PATHS);

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    console.error("Error in updateItem server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating the item.",
    };
  }
}

/**
 * Server action to delete an existing item.
 * Checks session and ownership, and deletes the item from the database.
 */
export async function deleteItem(
  itemId: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    if (!itemId || typeof itemId !== "string" || !itemId.trim()) {
      return {
        success: false,
        error: "Item ID is required.",
      };
    }

    const trimmedItemId = itemId.trim();

    // 1. Authenticate session
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to delete items.",
      };
    }

    // 2. Delete from database
    const deleted = await deleteItemInDb(trimmedItemId, userId);

    if (!deleted) {
      return {
        success: false,
        error: "Item not found or you do not have permission to delete it.",
      };
    }

    return {
      success: true,
      data: { id: trimmedItemId },
    };
  } catch (error) {
    console.error("Error in deleteItem server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting the item.",
    };
  }
}

async function toggleItemFlag(
  itemId: string,
  field: "isFavorite" | "isPinned",
  targetState: boolean | undefined,
  fallbackError: string,
): Promise<ActionResult<ItemDetail>> {
  try {
    if (!itemId || typeof itemId !== "string") {
      return { success: false, error: "Item ID is required." };
    }

    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to update items.",
      };
    }

    let nextValue = targetState;
    if (nextValue === undefined) {
      const existing = await prisma.item.findFirst({
        where: { id: itemId, userId },
        select: { isFavorite: true, isPinned: true },
      });
      if (!existing) {
        return {
          success: false,
          error: "Item not found or you do not have permission to edit it.",
        };
      }
      nextValue = !existing[field];
    }

    const updated = await updateItemInDb(itemId, userId, { [field]: nextValue });
    if (!updated) {
      return { success: false, error: "Failed to update item." };
    }

    safeRevalidatePaths(ITEM_REVALIDATE_PATHS);

    return { success: true, data: updated };
  } catch (error) {
    console.error(`Error toggling ${field} in server action:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : fallbackError,
    };
  }
}

/**
 * Server action to toggle or set an item's favorite status.
 */
export async function toggleItemFavorite(
  itemId: string,
  targetState?: boolean,
): Promise<ActionResult<ItemDetail>> {
  return toggleItemFlag(
    itemId,
    "isFavorite",
    targetState,
    "Failed to toggle favorite status.",
  );
}

/**
 * Server action to toggle or set an item's pin status.
 */
export async function toggleItemPin(
  itemId: string,
  targetState?: boolean,
): Promise<ActionResult<ItemDetail>> {
  return toggleItemFlag(
    itemId,
    "isPinned",
    targetState,
    "Failed to toggle pin status.",
  );
}
