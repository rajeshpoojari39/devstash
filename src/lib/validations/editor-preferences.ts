import { z } from "zod";

export const EDITOR_FONT_SIZES = [12, 13, 14, 15, 16, 18, 20] as const;
export const EDITOR_TAB_SIZES = [2, 4, 8] as const;
export const EDITOR_THEMES = ["vs-dark", "monokai", "github-dark"] as const;

export type EditorFontSize = (typeof EDITOR_FONT_SIZES)[number];
export type EditorTabSize = (typeof EDITOR_TAB_SIZES)[number];
export type EditorTheme = (typeof EDITOR_THEMES)[number];

export interface EditorPreferences {
  fontSize: EditorFontSize;
  tabSize: EditorTabSize;
  wordWrap: boolean;
  minimap: boolean;
  theme: EditorTheme;
}

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  fontSize: 13,
  tabSize: 2,
  wordWrap: true,
  minimap: false,
  theme: "vs-dark",
};

export const editorPreferencesSchema = z.object({
  fontSize: z
    .number()
    .int()
    .refine(
      (val): val is EditorFontSize =>
        (EDITOR_FONT_SIZES as readonly number[]).includes(val),
      "Invalid font size",
    ),
  tabSize: z
    .number()
    .int()
    .refine(
      (val): val is EditorTabSize =>
        (EDITOR_TAB_SIZES as readonly number[]).includes(val),
      "Invalid tab size",
    ),
  wordWrap: z.boolean(),
  minimap: z.boolean(),
  theme: z.enum(EDITOR_THEMES),
});

export type EditorPreferencesInput = z.infer<typeof editorPreferencesSchema>;

/**
 * Normalizes raw JSON preferences from the database into a complete,
 * validated EditorPreferences object, falling back to defaults per field.
 */
export function normalizeEditorPreferences(raw: unknown): EditorPreferences {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...DEFAULT_EDITOR_PREFERENCES };
  }

  const record = raw as Record<string, unknown>;

  const fontSize =
    typeof record.fontSize === "number" &&
    (EDITOR_FONT_SIZES as readonly number[]).includes(record.fontSize)
      ? (record.fontSize as EditorFontSize)
      : DEFAULT_EDITOR_PREFERENCES.fontSize;

  const tabSize =
    typeof record.tabSize === "number" &&
    (EDITOR_TAB_SIZES as readonly number[]).includes(record.tabSize)
      ? (record.tabSize as EditorTabSize)
      : DEFAULT_EDITOR_PREFERENCES.tabSize;

  const wordWrap =
    typeof record.wordWrap === "boolean"
      ? record.wordWrap
      : DEFAULT_EDITOR_PREFERENCES.wordWrap;

  const minimap =
    typeof record.minimap === "boolean"
      ? record.minimap
      : DEFAULT_EDITOR_PREFERENCES.minimap;

  const theme =
    typeof record.theme === "string" &&
    (EDITOR_THEMES as readonly string[]).includes(record.theme)
      ? (record.theme as EditorTheme)
      : DEFAULT_EDITOR_PREFERENCES.theme;

  return {
    fontSize,
    tabSize,
    wordWrap,
    minimap,
    theme,
  };
}
