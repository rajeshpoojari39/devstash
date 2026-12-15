import { describe, expect, it } from "vitest";
import {
  DEFAULT_EDITOR_PREFERENCES,
  editorPreferencesSchema,
  normalizeEditorPreferences,
} from "./editor-preferences";

describe("editorPreferencesSchema", () => {
  it("accepts valid editor preferences", () => {
    const result = editorPreferencesSchema.safeParse({
      fontSize: 16,
      tabSize: 4,
      wordWrap: false,
      minimap: true,
      theme: "monokai",
    });

    expect(result.success).toBe(true);
  });

  it("rejects unsupported font size", () => {
    const result = editorPreferencesSchema.safeParse({
      ...DEFAULT_EDITOR_PREFERENCES,
      fontSize: 22,
    });

    expect(result.success).toBe(false);
  });

  it("rejects unsupported tab size", () => {
    const result = editorPreferencesSchema.safeParse({
      ...DEFAULT_EDITOR_PREFERENCES,
      tabSize: 3,
    });

    expect(result.success).toBe(false);
  });

  it("rejects unsupported theme", () => {
    const result = editorPreferencesSchema.safeParse({
      ...DEFAULT_EDITOR_PREFERENCES,
      theme: "solarized-light",
    });

    expect(result.success).toBe(false);
  });
});

describe("normalizeEditorPreferences", () => {
  it("returns defaults for null, undefined, or non-object inputs", () => {
    expect(normalizeEditorPreferences(null)).toEqual(
      DEFAULT_EDITOR_PREFERENCES,
    );
    expect(normalizeEditorPreferences(undefined)).toEqual(
      DEFAULT_EDITOR_PREFERENCES,
    );
    expect(normalizeEditorPreferences("invalid")).toEqual(
      DEFAULT_EDITOR_PREFERENCES,
    );
    expect(normalizeEditorPreferences([])).toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it("merges valid partial preferences with defaults", () => {
    expect(
      normalizeEditorPreferences({
        fontSize: 18,
        theme: "github-dark",
      }),
    ).toEqual({
      ...DEFAULT_EDITOR_PREFERENCES,
      fontSize: 18,
      theme: "github-dark",
    });
  });

  it("falls back to defaults for invalid individual fields", () => {
    expect(
      normalizeEditorPreferences({
        fontSize: 99,
        tabSize: 4,
        wordWrap: "yes",
        minimap: true,
        theme: "unknown-theme",
      }),
    ).toEqual({
      fontSize: DEFAULT_EDITOR_PREFERENCES.fontSize,
      tabSize: 4,
      wordWrap: DEFAULT_EDITOR_PREFERENCES.wordWrap,
      minimap: true,
      theme: DEFAULT_EDITOR_PREFERENCES.theme,
    });
  });
});
