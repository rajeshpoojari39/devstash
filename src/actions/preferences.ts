"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUserId } from "@/lib/auth";
import { updateEditorPreferencesInDb } from "@/lib/db/preferences";
import {
  EditorPreferences,
  editorPreferencesSchema,
} from "@/lib/validations/editor-preferences";
import type { ActionResult } from "@/lib/validations/item";

/**
 * Server action to update the authenticated user's Monaco editor preferences.
 */
export async function updateEditorPreferences(
  input: EditorPreferences,
): Promise<ActionResult<EditorPreferences>> {
  try {
    const validation = editorPreferencesSchema.safeParse(input);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return {
        success: false,
        error: firstIssue
          ? firstIssue.message
          : "Invalid editor preferences payload.",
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

    revalidatePath("/settings");
    revalidatePath("/dashboard");
    revalidatePath("/items");
    revalidatePath("/collections");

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
