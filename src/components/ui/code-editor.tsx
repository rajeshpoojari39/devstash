"use client";

import * as React from "react";
import Editor, { type Monaco, type OnMount } from "@monaco-editor/react";
import type * as monacoEditor from "monaco-editor";
import {
  Copy,
  Check,
  Sparkles,
  Loader2,
  Crown,
  Code as CodeIcon,
} from "lucide-react";
import { toast } from "sonner";
import { normalizeMonacoLanguage } from "@/lib/item-utils";
import { useEditorPreferences } from "@/components/settings/editor-preferences-context";
import { explainCode } from "@/actions/ai";
import { MarkdownContent } from "@/components/ui/markdown-content";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface CodeEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  language?: string | null;
  readOnly?: boolean;
  minHeight?: number;
  maxHeight?: number;
  className?: string;
  placeholder?: string;
  showLineNumbers?: boolean;
  showCopyButton?: boolean;
  showLanguageBadge?: boolean;
  enableExplain?: boolean;
  isPro?: boolean;
  explainItemType?: "snippet" | "command";
  explainItemTitle?: string;
}

export function CodeEditor({
  value,
  defaultValue = "",
  onChange,
  language = "typescript",
  readOnly = false,
  minHeight = 80,
  maxHeight = 400,
  className,
  showLineNumbers = true,
  showCopyButton = true,
  showLanguageBadge = true,
  enableExplain = false,
  isPro = false,
  explainItemType = "snippet",
  explainItemTitle = "",
}: CodeEditorProps) {
  const { preferences } = useEditorPreferences();
  const [copied, setCopied] = React.useState(false);
  const [editorHeight, setEditorHeight] = React.useState<number>(minHeight);
  const [activeTab, setActiveTab] = React.useState<"code" | "explain">("code");
  const [explanationState, setExplanationState] = React.useState<{
    code: string;
    text: string;
  } | null>(null);
  const [isExplaining, setIsExplaining] = React.useState(false);
  const editorRef = React.useRef<monacoEditor.editor.IStandaloneCodeEditor | null>(
    null,
  );
  const monacoRef = React.useRef<Monaco | null>(null);

  const monacoLanguage = normalizeMonacoLanguage(language);
  const displayLanguage = language?.trim() || "code";
  const canExplain = Boolean(
    enableExplain &&
      readOnly &&
      (explainItemType === "snippet" || explainItemType === "command"),
  );

  // Define custom themes before Monaco mounts
  const handleBeforeMount = (monaco: Monaco) => {
    monacoRef.current = monaco;

    monaco.editor.defineTheme("monokai", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "", background: "272822", foreground: "f8f8f2" },
        { token: "comment", foreground: "75715e", fontStyle: "italic" },
        { token: "keyword", foreground: "f92672" },
        { token: "string", foreground: "e6db74" },
        { token: "number", foreground: "ae81ff" },
        { token: "type", foreground: "66d9ef", fontStyle: "italic" },
        { token: "function", foreground: "a6e22e" },
      ],
      colors: {
        "editor.background": "#272822",
        "editor.foreground": "#f8f8f2",
        "editorLineNumber.foreground": "#90908a",
        "editorLineNumber.activeForeground": "#f8f8f2",
        "editor.lineHighlightBackground": "#3e3d32",
        "editorCursor.foreground": "#f8f8f0",
        "editor.selectionBackground": "#49483e",
        "editor.inactiveSelectionBackground": "#49483e80",
      },
    });

    monaco.editor.defineTheme("github-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "", background: "0d1117", foreground: "e6edf3" },
        { token: "comment", foreground: "8b949e", fontStyle: "italic" },
        { token: "keyword", foreground: "ff7b72" },
        { token: "string", foreground: "a5d6ff" },
        { token: "number", foreground: "79c0ff" },
        { token: "type", foreground: "ffa657" },
        { token: "function", foreground: "d2a8ff" },
      ],
      colors: {
        "editor.background": "#0d1117",
        "editor.foreground": "#e6edf3",
        "editorLineNumber.foreground": "#6e7681",
        "editorLineNumber.activeForeground": "#e6edf3",
        "editor.lineHighlightBackground": "#161b22",
        "editorCursor.foreground": "#58a6ff",
        "editor.selectionBackground": "#264f78",
        "editor.inactiveSelectionBackground": "#264f7880",
      },
    });
  };

  // Adjust height fluidly up to maxHeight
  const updateEditorHeight = React.useCallback(
    (editor: monacoEditor.editor.IStandaloneCodeEditor) => {
      const contentHeight = editor.getContentHeight();
      const nextHeight = Math.min(
        Math.max(contentHeight + 4, minHeight),
        maxHeight,
      );
      setEditorHeight(nextHeight);
      editor.layout();
    },
    [minHeight, maxHeight],
  );

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    monaco.editor.setTheme(preferences.theme);

    updateEditorHeight(editor);

    editor.onDidContentSizeChange(() => {
      updateEditorHeight(editor);
    });
  };

  React.useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(preferences.theme);
    }
    if (editorRef.current) {
      updateEditorHeight(editorRef.current);
    }
  }, [value, preferences, updateEditorHeight]);

  const currentCode = value ?? defaultValue;
  const explanation =
    explanationState?.code === currentCode ? explanationState.text : null;
  const currentTab =
    canExplain && explanation !== null ? activeTab : "code";

  const handleCopy = async () => {
    const textToCopy =
      currentTab === "explain" && explanation
        ? explanation
        : (value ?? editorRef.current?.getValue() ?? defaultValue);
    if (!textToCopy || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code content:", err);
    }
  };

  const handleExplain = async () => {
    if (!isPro) {
      toast.error("AI features require Pro subscription");
      return;
    }

    const codeToExplain = (
      value ??
      editorRef.current?.getValue() ??
      defaultValue
    ).trim();

    if (!codeToExplain) {
      toast.error("Code is required to generate an explanation.");
      return;
    }

    setIsExplaining(true);
    try {
      const result = await explainCode({
        code: codeToExplain,
        language: language ?? "",
        type: explainItemType,
        title: explainItemTitle,
      });

      if (!result.success || !result.data) {
        toast.error(result.error || "Failed to explain code.");
        return;
      }

      setExplanationState({
        code: currentCode,
        text: result.data,
      });
      setActiveTab("explain");
    } catch {
      toast.error("Failed to explain code. Please try again.");
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col rounded-lg border border-border/80 bg-zinc-950 overflow-hidden shadow-xs text-foreground",
        className,
      )}
    >
      {/* macOS-style Header */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-zinc-900/90 border-b border-zinc-800/80 select-none shrink-0 gap-2">
        {/* Left Header: macOS Window Controls + Code/Explain Tabs */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#ff5f56] border border-[#e0443e]/40 shadow-xs" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e] border border-[#dea123]/40 shadow-xs" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f] border border-[#1aab29]/40 shadow-xs" />
          </div>

          {canExplain && explanation !== null && (
            <div className="flex items-center bg-zinc-950/80 p-0.5 rounded-md border border-zinc-700/60">
              <button
                type="button"
                onClick={() => setActiveTab("code")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  currentTab === "code"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Code tab"
              >
                <CodeIcon className="h-3 w-3" />
                <span>Code</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("explain")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  currentTab === "explain"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Explain tab"
              >
                <Sparkles className="h-3 w-3 text-indigo-400" />
                <span>Explain</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Header: Language Badge, Explain Button & Copy Button */}
        <div className="flex items-center gap-2 shrink-0">
          {showLanguageBadge && (
            <span className="text-[11px] font-mono font-medium text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700/60 uppercase tracking-wider">
              {displayLanguage}
            </span>
          )}

          {canExplain &&
            (isPro ? (
              <button
                type="button"
                onClick={handleExplain}
                disabled={isExplaining}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer select-none disabled:opacity-60 disabled:cursor-not-allowed",
                  "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent",
                )}
                title={
                  explanation ? "Regenerate explanation" : "Explain code with AI"
                }
                aria-label="Explain code"
              >
                {isExplaining ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                    <span>Explaining...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Explain</span>
                  </>
                )}
              </button>
            ) : (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={handleExplain}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent transition-colors cursor-pointer select-none"
                      aria-label="Explain code (Pro feature)"
                    >
                      <Crown className="h-3.5 w-3.5 text-amber-400" />
                      <span>Explain</span>
                    </button>
                  }
                />
                <TooltipContent side="top">
                  AI features require Pro subscription
                </TooltipContent>
              </Tooltip>
            ))}

          {showCopyButton && (
            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer select-none",
                copied
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent",
              )}
              title={
                copied
                  ? "Copied to clipboard!"
                  : currentTab === "explain" && explanation
                    ? "Copy explanation"
                    : "Copy code"
              }
              aria-label={
                currentTab === "explain" && explanation
                  ? "Copy explanation"
                  : "Copy code"
              }
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Editor / Explanation Content Area */}
      {currentTab === "explain" && explanation !== null ? (
        <div
          className="w-full overflow-y-auto p-4 bg-[#1e1e1e] text-zinc-200 text-xs sm:text-sm leading-relaxed selection:bg-zinc-700 selection:text-white"
          style={{
            minHeight: `${Math.max(editorHeight, 160)}px`,
            maxHeight: `${maxHeight}px`,
          }}
        >
          <MarkdownContent content={explanation} />
        </div>
      ) : (
        <div
          className="w-full relative transition-[height] duration-75 ease-out"
          style={{ height: `${editorHeight}px` }}
        >
          <Editor
            height="100%"
            language={monacoLanguage}
            value={value}
            defaultValue={defaultValue}
            theme={preferences.theme}
            beforeMount={handleBeforeMount}
            onMount={handleEditorMount}
            onChange={(val) => onChange?.(val ?? "")}
            options={{
              readOnly,
              domReadOnly: readOnly,
              minimap: { enabled: preferences.minimap },
              scrollBeyondLastLine: false,
              wordWrap: preferences.wordWrap ? "on" : "off",
              fontSize: preferences.fontSize,
              lineHeight: Math.round(preferences.fontSize * 1.54),
              fontFamily:
                "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
              tabSize: preferences.tabSize,
              lineNumbers: showLineNumbers ? "on" : "off",
              glyphMargin: false,
              folding: false,
              lineDecorationsWidth: showLineNumbers ? 10 : 0,
              lineNumbersMinChars: showLineNumbers ? 3 : 0,
              automaticLayout: true,
              padding: { top: 8, bottom: 8 },
              renderLineHighlight: readOnly ? "none" : "line",
              contextmenu: !readOnly,
              overviewRulerBorder: false,
              hideCursorInOverviewRuler: true,
              scrollbar: {
                vertical: "auto",
                horizontal: "auto",
                verticalScrollbarSize: 8,
                horizontalScrollbarSize: 8,
                useShadows: false,
              },
            }}
            loading={
              <div
                className="flex items-center justify-center bg-zinc-950 text-zinc-500 font-mono text-xs w-full"
                style={{ height: `${minHeight}px` }}
              >
                Loading editor...
              </div>
            }
          />
        </div>
      )}
    </div>
  );
}

