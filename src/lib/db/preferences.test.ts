import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_EDITOR_PREFERENCES } from "@/lib/validations/editor-preferences";

const { mockFindUnique, mockUpdate } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(),
  mockUpdate: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mockFindUnique,
      update: mockUpdate,
    },
  },
}));

vi.mock("react", () => ({
  cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

import {
  getEditorPreferences,
  updateEditorPreferencesInDb,
} from "./preferences";

describe("getEditorPreferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns default preferences when user is not found", async () => {
    mockFindUnique.mockResolvedValueOnce(null);

    const result = await getEditorPreferences("missing-user");

    expect(result).toEqual(DEFAULT_EDITOR_PREFERENCES);
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { id: "missing-user" },
      select: { editorPreferences: true },
    });
  });

  it("normalizes partial or null stored preferences", async () => {
    mockFindUnique.mockResolvedValueOnce({
      editorPreferences: {
        fontSize: 16,
        minimap: true,
      },
    });

    const result = await getEditorPreferences("user-1");

    expect(result).toEqual({
      ...DEFAULT_EDITOR_PREFERENCES,
      fontSize: 16,
      minimap: true,
    });
  });
});

describe("updateEditorPreferencesInDb", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("persists preferences on User and returns normalized result", async () => {
    const prefs = {
      fontSize: 15 as const,
      tabSize: 4 as const,
      wordWrap: false,
      minimap: true,
      theme: "github-dark" as const,
    };

    mockUpdate.mockResolvedValueOnce({
      editorPreferences: prefs,
    });

    const result = await updateEditorPreferencesInDb("user-1", prefs);

    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { editorPreferences: prefs },
      select: { editorPreferences: true },
    });
    expect(result).toEqual(prefs);
  });
});
