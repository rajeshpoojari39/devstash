import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_EDITOR_PREFERENCES } from "@/lib/validations/editor-preferences";

const {
  mockGetAuthenticatedUserId,
  mockUpdateEditorPreferencesInDb,
  mockRevalidatePath,
} = vi.hoisted(() => ({
  mockGetAuthenticatedUserId: vi.fn(),
  mockUpdateEditorPreferencesInDb: vi.fn(),
  mockRevalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getAuthenticatedUserId: mockGetAuthenticatedUserId,
}));

vi.mock("@/lib/db/preferences", () => ({
  updateEditorPreferencesInDb: mockUpdateEditorPreferencesInDb,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

import { updateEditorPreferences } from "./preferences";

describe("updateEditorPreferences server action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns validation error when payload is invalid", async () => {
    const result = await updateEditorPreferences({
      ...DEFAULT_EDITOR_PREFERENCES,
      theme: "invalid-theme" as never,
    });

    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
    expect(mockGetAuthenticatedUserId).not.toHaveBeenCalled();
    expect(mockUpdateEditorPreferencesInDb).not.toHaveBeenCalled();
  });

  it("returns unauthorized error when user is not authenticated", async () => {
    mockGetAuthenticatedUserId.mockResolvedValueOnce(null);

    const result = await updateEditorPreferences(DEFAULT_EDITOR_PREFERENCES);

    expect(result).toEqual({
      success: false,
      error: "Unauthorized. Please sign in to update preferences.",
    });
    expect(mockUpdateEditorPreferencesInDb).not.toHaveBeenCalled();
  });

  it("persists preferences and revalidates relevant routes", async () => {
    const updated = {
      fontSize: 16 as const,
      tabSize: 4 as const,
      wordWrap: false,
      minimap: true,
      theme: "monokai" as const,
    };

    mockGetAuthenticatedUserId.mockResolvedValueOnce("user-123");
    mockUpdateEditorPreferencesInDb.mockResolvedValueOnce(updated);

    const result = await updateEditorPreferences(updated);

    expect(result).toEqual({
      success: true,
      data: updated,
    });
    expect(mockUpdateEditorPreferencesInDb).toHaveBeenCalledWith(
      "user-123",
      updated,
    );
    expect(mockRevalidatePath).toHaveBeenCalledWith("/settings");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/items");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/collections");
  });

  it("handles database errors gracefully", async () => {
    mockGetAuthenticatedUserId.mockResolvedValueOnce("user-123");
    mockUpdateEditorPreferencesInDb.mockRejectedValueOnce(new Error("DB error"));

    const result = await updateEditorPreferences(DEFAULT_EDITOR_PREFERENCES);

    expect(result).toEqual({
      success: false,
      error: "Failed to save editor preferences.",
    });
  });
});
