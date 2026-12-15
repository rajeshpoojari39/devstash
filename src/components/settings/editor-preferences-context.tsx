"use client";

import * as React from "react";
import { toast } from "sonner";
import { updateEditorPreferences } from "@/actions/preferences";
import {
  DEFAULT_EDITOR_PREFERENCES,
  EditorPreferences,
} from "@/lib/validations/editor-preferences";

interface EditorPreferencesContextValue {
  preferences: EditorPreferences;
  isSaving: boolean;
  updatePreference: <K extends keyof EditorPreferences>(
    key: K,
    value: EditorPreferences[K],
  ) => Promise<void>;
  updatePreferences: (partial: Partial<EditorPreferences>) => Promise<void>;
}

const EditorPreferencesContext =
  React.createContext<EditorPreferencesContextValue | null>(null);

interface EditorPreferencesProviderProps {
  initialPreferences?: EditorPreferences;
  children: React.ReactNode;
}

export function EditorPreferencesProvider({
  initialPreferences = DEFAULT_EDITOR_PREFERENCES,
  children,
}: EditorPreferencesProviderProps) {
  const [preferences, setPreferences] =
    React.useState<EditorPreferences>(initialPreferences);
  const [isSaving, setIsSaving] = React.useState(false);

  // Keep a ref to the latest preferences so rapid sequential changes don't read stale state
  const preferencesRef = React.useRef<EditorPreferences>(initialPreferences);

  React.useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);

  const updatePreferences = React.useCallback(
    async (partial: Partial<EditorPreferences>) => {
      const previous = preferencesRef.current;
      const next: EditorPreferences = { ...previous, ...partial };

      preferencesRef.current = next;
      setPreferences(next);
      setIsSaving(true);

      try {
        const result = await updateEditorPreferences(next);
        if (!result.success) {
          preferencesRef.current = previous;
          setPreferences(previous);
          toast.error(result.error || "Failed to save editor preferences");
          return;
        }

        if (result.data) {
          preferencesRef.current = result.data;
          setPreferences(result.data);
        }

        toast.success("Editor preferences saved");
      } catch {
        preferencesRef.current = previous;
        setPreferences(previous);
        toast.error("Failed to save editor preferences");
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  const updatePreference = React.useCallback(
    async <K extends keyof EditorPreferences>(
      key: K,
      value: EditorPreferences[K],
    ) => {
      await updatePreferences({ [key]: value } as Partial<EditorPreferences>);
    },
    [updatePreferences],
  );

  const contextValue = React.useMemo(
    () => ({
      preferences,
      isSaving,
      updatePreference,
      updatePreferences,
    }),
    [preferences, isSaving, updatePreference, updatePreferences],
  );

  return (
    <EditorPreferencesContext.Provider value={contextValue}>
      {children}
    </EditorPreferencesContext.Provider>
  );
}

const FALLBACK_CONTEXT: EditorPreferencesContextValue = {
  preferences: DEFAULT_EDITOR_PREFERENCES,
  isSaving: false,
  updatePreference: async () => {},
  updatePreferences: async () => {},
};

export function useEditorPreferences(): EditorPreferencesContextValue {
  const context = React.useContext(EditorPreferencesContext);
  return context ?? FALLBACK_CONTEXT;
}
