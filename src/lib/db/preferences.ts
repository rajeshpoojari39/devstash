import { cache } from "react";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_EDITOR_PREFERENCES,
  EditorPreferences,
  normalizeEditorPreferences,
} from "@/lib/validations/editor-preferences";

/**
 * Fetches and normalizes the user's editor preferences from the database.
 * Memoized per request via `React.cache`.
 */
export const getEditorPreferences = cache(
  async (userId: string): Promise<EditorPreferences> => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { editorPreferences: true },
    });

    if (!user) {
      return { ...DEFAULT_EDITOR_PREFERENCES };
    }

    return normalizeEditorPreferences(user.editorPreferences);
  },
);

/**
 * Persists validated editor preferences on the User record.
 */
export async function updateEditorPreferencesInDb(
  userId: string,
  preferences: EditorPreferences,
): Promise<EditorPreferences> {
  const payload: Prisma.InputJsonObject = {
    fontSize: preferences.fontSize,
    tabSize: preferences.tabSize,
    wordWrap: preferences.wordWrap,
    minimap: preferences.minimap,
    theme: preferences.theme,
  };

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      editorPreferences: payload,
    },
    select: { editorPreferences: true },
  });

  return normalizeEditorPreferences(updated.editorPreferences);
}
