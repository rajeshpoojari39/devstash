"use server";

import { getAuthenticatedUserId } from "@/lib/auth";
import { validateInput, safeRevalidatePaths } from "@/lib/actions";
import {
  updateCollection as updateCollectionInDb,
  deleteCollection as deleteCollectionInDb,
  toggleCollectionFavorite as toggleCollectionFavoriteInDb,
  DashboardCollection,
} from "@/lib/db/collections";
import {
  updateCollectionSchema,
  UpdateCollectionInput,
} from "@/lib/validations/collection";
import type { ActionResult } from "@/types/action";

function revalidateCollectionRoutes(collectionId: string) {
  safeRevalidatePaths([
    "/dashboard",
    "/collections",
    `/collections/${collectionId}`,
    "/items",
  ]);
}

/**
 * Server action to update a collection's metadata (name and description).
 * Validates inputs with Zod, checks authenticated ownership, updates in DB,
 * and revalidates affected routes.
 */
export async function updateCollection(
  collectionId: string,
  data: UpdateCollectionInput,
): Promise<ActionResult<DashboardCollection>> {
  try {
    if (!collectionId || typeof collectionId !== "string" || !collectionId.trim()) {
      return {
        success: false,
        error: "Collection ID is required.",
      };
    }

    const validation = validateInput(
      updateCollectionSchema,
      data,
      "Invalid collection payload.",
    );
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
      };
    }

    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to edit collections.",
      };
    }

    const trimmedId = collectionId.trim();
    const updated = await updateCollectionInDb(trimmedId, userId, {
      name: validation.data.name,
      description: validation.data.description,
    });

    if (!updated) {
      return {
        success: false,
        error: "Collection not found or you do not have permission to edit it.",
      };
    }

    revalidateCollectionRoutes(trimmedId);

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    console.error("Error in updateCollection server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating the collection.",
    };
  }
}

/**
 * Server action to delete a collection owned by the current user.
 * Items inside the collection are NOT deleted — only their membership in the collection is removed.
 */
export async function deleteCollection(
  collectionId: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    if (!collectionId || typeof collectionId !== "string" || !collectionId.trim()) {
      return {
        success: false,
        error: "Collection ID is required.",
      };
    }

    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to delete collections.",
      };
    }

    const trimmedId = collectionId.trim();
    const deleted = await deleteCollectionInDb(trimmedId, userId);

    if (!deleted) {
      return {
        success: false,
        error:
          "Collection not found or you do not have permission to delete it.",
      };
    }

    revalidateCollectionRoutes(trimmedId);

    return {
      success: true,
      data: { id: trimmedId },
    };
  } catch (error) {
    console.error("Error in deleteCollection server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting the collection.",
    };
  }
}

/**
 * Server action to toggle or explicitly set a collection's favorite status.
 * Checks session and ownership, updates in DB, and revalidates affected routes.
 */
export async function toggleCollectionFavorite(
  collectionId: string,
  targetState?: boolean,
): Promise<ActionResult<DashboardCollection>> {
  try {
    if (!collectionId || typeof collectionId !== "string" || !collectionId.trim()) {
      return {
        success: false,
        error: "Collection ID is required.",
      };
    }

    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to update collections.",
      };
    }

    const trimmedId = collectionId.trim();
    const updated = await toggleCollectionFavoriteInDb(
      trimmedId,
      userId,
      targetState,
    );

    if (!updated) {
      return {
        success: false,
        error:
          "Collection not found or you do not have permission to edit it.",
      };
    }

    revalidateCollectionRoutes(trimmedId);

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    console.error("Error in toggleCollectionFavorite server action:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to toggle collection favorite status.",
    };
  }
}
