"use client";

import { Code2, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useEditorPreferences } from "@/components/settings/editor-preferences-context";
import {
  EDITOR_FONT_SIZES,
  EDITOR_TAB_SIZES,
  EDITOR_THEMES,
  EditorFontSize,
  EditorTabSize,
  EditorTheme,
} from "@/lib/validations/editor-preferences";
import { cn } from "@/lib/utils";

const THEME_LABELS: Record<EditorTheme, string> = {
  "vs-dark": "VS Dark",
  monokai: "Monokai",
  "github-dark": "GitHub Dark",
};

interface SwitchToggleProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
}

function SwitchToggle({
  id,
  checked,
  onCheckedChange,
  ariaLabel,
}: SwitchToggleProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        checked ? "bg-primary" : "bg-muted",
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-sm ring-0 transition-transform",
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}

export function EditorPreferencesCard() {
  const { preferences, isSaving, updatePreference } = useEditorPreferences();

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="p-5 pb-3 border-b border-border/50 flex flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary shrink-0" />
            <CardTitle className="text-base font-semibold">
              Editor Preferences
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Customize the code editor appearance and behavior. Changes save
            automatically.
          </CardDescription>
        </div>

        {isSaving && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Saving...
          </span>
        )}
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        {/* Font Size */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5">
            <Label
              htmlFor="editor-font-size"
              className="text-sm font-medium text-foreground"
            >
              Font Size
            </Label>
            <p className="text-xs text-muted-foreground">
              Adjust the font size in pixels for code snippets and commands.
            </p>
          </div>

          <select
            id="editor-font-size"
            value={preferences.fontSize}
            onChange={(e) =>
              void updatePreference(
                "fontSize",
                Number(e.target.value) as EditorFontSize,
              )
            }
            className="h-9 w-full sm:w-40 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {EDITOR_FONT_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </div>

        {/* Tab Size */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5">
            <Label
              htmlFor="editor-tab-size"
              className="text-sm font-medium text-foreground"
            >
              Tab Size
            </Label>
            <p className="text-xs text-muted-foreground">
              Number of spaces used per indentation level.
            </p>
          </div>

          <select
            id="editor-tab-size"
            value={preferences.tabSize}
            onChange={(e) =>
              void updatePreference(
                "tabSize",
                Number(e.target.value) as EditorTabSize,
              )
            }
            className="h-9 w-full sm:w-40 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {EDITOR_TAB_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} spaces
              </option>
            ))}
          </select>
        </div>

        {/* Theme */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5">
            <Label
              htmlFor="editor-theme"
              className="text-sm font-medium text-foreground"
            >
              Theme
            </Label>
            <p className="text-xs text-muted-foreground">
              Choose the syntax highlighting color theme for the code editor.
            </p>
          </div>

          <select
            id="editor-theme"
            value={preferences.theme}
            onChange={(e) =>
              void updatePreference("theme", e.target.value as EditorTheme)
            }
            className="h-9 w-full sm:w-40 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {EDITOR_THEMES.map((theme) => (
              <option key={theme} value={theme}>
                {THEME_LABELS[theme]}
              </option>
            ))}
          </select>
        </div>

        {/* Word Wrap */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5">
            <Label
              htmlFor="editor-word-wrap"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              Word Wrap
            </Label>
            <p className="text-xs text-muted-foreground">
              Wrap long lines instead of scrolling horizontally.
            </p>
          </div>

          <SwitchToggle
            id="editor-word-wrap"
            checked={preferences.wordWrap}
            onCheckedChange={(checked) =>
              void updatePreference("wordWrap", checked)
            }
            ariaLabel="Toggle word wrap"
          />
        </div>

        {/* Minimap */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5">
            <Label
              htmlFor="editor-minimap"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              Minimap
            </Label>
            <p className="text-xs text-muted-foreground">
              Show a miniature code overview on the right side of the editor.
            </p>
          </div>

          <SwitchToggle
            id="editor-minimap"
            checked={preferences.minimap}
            onCheckedChange={(checked) =>
              void updatePreference("minimap", checked)
            }
            ariaLabel="Toggle minimap"
          />
        </div>
      </CardContent>
    </Card>
  );
}
