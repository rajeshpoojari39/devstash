"use server";

import { getAuthenticatedUserId } from "@/lib/auth";
import { validateInput, safeRevalidatePaths } from "@/lib/actions";
import { updateEditorPreferencesInDb } from "@/lib/db/preferences";
import {
  EditorPreferences,
  editorPreferencesSchema,
} from "@/lib/validations/editor-preferences";
import type { ActionResult } from "@/types/action";

/**
 * Server action to update the authenticated user's Monaco editor preferences.
 */
export async function updateEditorPreferences(
  input: EditorPreferences,
): Promise<ActionResult<EditorPreferences>> {
  try {
    const validation = validateInput(
      editorPreferencesSchema,
      input,
      "Invalid editor preferences payload.",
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
        error: "Unauthorized. Please sign in to update preferences.",
      };
    }

    const saved = await updateEditorPreferencesInDb(userId, validation.data);

    safeRevalidatePaths(["/settings", "/dashboard", "/items", "/collections"]);

    return {
      success: true,
      data: saved,
    };
  } catch (error) {
    console.error("Failed to update editor preferences:", error);
    return {
      success: false,
      error: "Failed to save editor preferences.",
    };
  }
}
