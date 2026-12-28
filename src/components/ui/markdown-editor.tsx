"use client";

import * as React from "react";
import {
  PenLine,
  Eye,
  Sparkles,
  Loader2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { optimizePrompt } from "@/actions/ai";
import type { OptimizePromptResult } from "@/lib/validations/ai";
import { MarkdownContent } from "@/components/ui/markdown-content";
import {
  EditorCopyButton,
  EditorWindowHeader,
  ProAiActionButton,
} from "@/components/ui/editor-header";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { cn } from "@/lib/utils";

export interface MarkdownEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  minHeight?: number;
  maxHeight?: number;
  className?: string;
  placeholder?: string;
  showCopyButton?: boolean;
  defaultTab?: "write" | "preview";
  enableOptimize?: boolean;
  isPro?: boolean;
  optimizeItemTitle?: string;
  onApplyOptimizedPrompt?: (optimizedPrompt: string) => Promise<void> | void;
}

export function MarkdownEditor({
  value,
  defaultValue = "",
  onChange,
  readOnly = false,
  minHeight = 180,
  maxHeight = 400,
  className,
  placeholder = "Write your markdown content here...",
  showCopyButton = true,
  defaultTab,
  enableOptimize = false,
  isPro = false,
  optimizeItemTitle = "",
  onApplyOptimizedPrompt,
}: MarkdownEditorProps) {
  const [tabState, setTabState] = React.useState<
    "write" | "preview" | "optimize"
  >(defaultTab ?? "write");
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string>(
    defaultValue,
  );
  const { copied, copy } = useCopyToClipboard();
  const [optimizationState, setOptimizationState] = React.useState<{
    prompt: string;
    result: OptimizePromptResult;
  } | null>(null);
  const [isOptimizing, setIsOptimizing] = React.useState(false);
  const [isApplyingOptimization, setIsApplyingOptimization] =
    React.useState(false);

  const currentContent = value !== undefined ? value : uncontrolledValue;
  const canOptimize = Boolean(enableOptimize);
  const optimization =
    optimizationState && optimizationState.prompt === currentContent
      ? optimizationState.result
      : null;

  const activeTab: "write" | "preview" | "optimize" =
    canOptimize && optimization !== null && tabState === "optimize"
      ? "optimize"
      : readOnly
        ? "preview"
        : tabState === "optimize"
          ? "write"
          : tabState;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    if (value === undefined) {
      setUncontrolledValue(nextVal);
    }
    onChange?.(nextVal);
  };

  const handleCopy = async () => {
    const textToCopy =
      activeTab === "optimize" && optimization
        ? optimization.optimizedPrompt
        : currentContent;
    await copy(textToCopy);
  };

  const handleOptimize = async () => {
    if (!isPro) {
      toast.error("AI features require Pro subscription");
      return;
    }

    const promptToOptimize = currentContent.trim();
    if (!promptToOptimize) {
      toast.error("Prompt content is required to optimize.");
      return;
    }

    setIsOptimizing(true);
    try {
      const result = await optimizePrompt({
        prompt: promptToOptimize,
        title: optimizeItemTitle,
      });

      if (!result.success || !result.data) {
        toast.error(result.error || "Failed to optimize prompt.");
        return;
      }

      setOptimizationState({
        prompt: currentContent,
        result: result.data,
      });
      setTabState("optimize");
    } catch {
      toast.error("Failed to optimize prompt. Please try again.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleUseOptimizedPrompt = async () => {
    if (!optimization) return;

    setIsApplyingOptimization(true);
    try {
      if (onApplyOptimizedPrompt) {
        await onApplyOptimizedPrompt(optimization.optimizedPrompt);
      } else {
        if (value === undefined) {
          setUncontrolledValue(optimization.optimizedPrompt);
        }
        onChange?.(optimization.optimizedPrompt);
      }

      setOptimizationState(null);
      setTabState(readOnly ? "preview" : "write");
    } finally {
      setIsApplyingOptimization(false);
    }
  };

  const handleDismissOptimization = () => {
    setOptimizationState(null);
    setTabState(readOnly ? "preview" : "write");
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col rounded-lg border border-border/80 bg-[#1e1e1e] overflow-hidden shadow-xs text-foreground",
        className,
      )}
    >
      {/* macOS-style Header with Tabs */}
      <EditorWindowHeader
        className="bg-[#2d2d2d] border-zinc-800/90"
        leftSlot={
          !readOnly ? (
            <div className="flex items-center bg-zinc-900/80 p-0.5 rounded-md border border-zinc-700/60">
              <button
                type="button"
                onClick={() => setTabState("write")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  activeTab === "write"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Write tab"
              >
                <PenLine className="h-3 w-3" />
                <span>Write</span>
              </button>
              <button
                type="button"
                onClick={() => setTabState("preview")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  activeTab === "preview"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Preview tab"
              >
                <Eye className="h-3 w-3" />
                <span>Preview</span>
              </button>
              {canOptimize && optimization !== null && (
                <button
                  type="button"
                  onClick={() => setTabState("optimize")}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                    activeTab === "optimize"
                      ? "bg-zinc-800 text-zinc-100 shadow-xs"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                  )}
                  aria-label="Optimize tab"
                >
                  <Sparkles className="h-3 w-3 text-indigo-400" />
                  <span>Optimize</span>
                </button>
              )}
            </div>
          ) : canOptimize && optimization !== null ? (
            <div className="flex items-center bg-zinc-900/80 p-0.5 rounded-md border border-zinc-700/60">
              <button
                type="button"
                onClick={() => setTabState("preview")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  activeTab === "preview"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Preview tab"
              >
                <Eye className="h-3 w-3" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setTabState("optimize")}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded transition-all cursor-pointer select-none",
                  activeTab === "optimize"
                    ? "bg-zinc-800 text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40",
                )}
                aria-label="Optimize tab"
              >
                <Sparkles className="h-3 w-3 text-indigo-400" />
                <span>Optimize</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium font-mono text-zinc-400 bg-zinc-800/80 rounded border border-zinc-700/60 uppercase tracking-wider">
              <Eye className="h-3 w-3 text-zinc-400" />
              <span>Preview</span>
            </div>
          )
        }
        rightSlot={
          <>
            {canOptimize && (
              <ProAiActionButton
                isPro={isPro}
                isLoading={isOptimizing}
                label="Optimize"
                loadingLabel="Optimizing..."
                proTitle={
                  optimization ? "Re-optimize prompt" : "Optimize prompt with AI"
                }
                ariaLabel="Optimize prompt"
                proLockedAriaLabel="Optimize prompt (Pro feature)"
                onClick={handleOptimize}
              />
            )}

            {showCopyButton && (
              <EditorCopyButton
                copied={copied}
                onCopy={handleCopy}
                title={
                  activeTab === "optimize" && optimization
                    ? "Copy optimized prompt"
                    : "Copy markdown"
                }
                ariaLabel={
                  activeTab === "optimize" && optimization
                    ? "Copy optimized prompt"
                    : "Copy markdown"
                }
              />
            )}
          </>
        }
      />

      {/* Editor / Preview / Optimize Content Body */}
      <div
        className="w-full relative flex flex-col"
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: `${maxHeight}px`,
        }}
      >
        {activeTab === "optimize" && optimization !== null ? (
          <div
            className="w-full flex-1 overflow-y-auto bg-[#1e1e1e] text-zinc-200 text-xs sm:text-sm leading-relaxed selection:bg-zinc-700 selection:text-white"
            style={{ minHeight: `${minHeight}px` }}
          >
            {/* Optimization Summary & Confirmation Banner */}
            <div className="p-3.5 bg-indigo-500/10 border-b border-indigo-500/20 flex flex-col gap-2.5">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-zinc-100">
                    {optimization.needsRefinement
                      ? "Suggested Prompt Refinement"
                      : "Prompt Looks Well-Structured"}
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {optimization.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-medium text-indigo-300">
                  {optimization.needsRefinement
                    ? "Do you want to use this updated prompt?"
                    : "No major changes needed."}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDismissOptimization}
                    disabled={isApplyingOptimization}
                    className="px-2.5 py-1 rounded text-[11px] font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 border border-zinc-700/70 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {optimization.needsRefinement ? "Keep Original" : "Dismiss"}
                  </button>
                  {(optimization.needsRefinement ||
                    optimization.optimizedPrompt.trim() !==
                      currentContent.trim()) && (
                    <button
                      type="button"
                      onClick={handleUseOptimizedPrompt}
                      disabled={isApplyingOptimization}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isApplyingOptimization ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Applying...</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Use Updated Prompt</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Optimized Prompt Preview */}
            <div className="p-4 markdown-preview">
              <MarkdownContent content={optimization.optimizedPrompt} />
            </div>
          </div>
        ) : activeTab === "write" && !readOnly ? (
          <textarea
            value={currentContent}
            onChange={handleChange}
            placeholder={placeholder}
            className="w-full flex-1 p-3.5 bg-[#1e1e1e] text-zinc-100 placeholder:text-zinc-500 font-mono text-xs sm:text-sm leading-relaxed border-0 outline-none focus:ring-0 focus:outline-none resize-none overflow-y-auto"
            style={{ minHeight: `${minHeight}px`, height: "100%" }}
            rows={Math.max(4, Math.floor(minHeight / 24))}
          />
        ) : (
          <div
            className="w-full flex-1 overflow-y-auto p-4 bg-[#1e1e1e] text-zinc-200 text-xs sm:text-sm leading-relaxed markdown-preview selection:bg-zinc-700 selection:text-white"
            style={{ minHeight: `${minHeight}px` }}
          >
            {currentContent.trim() ? (
              <MarkdownContent content={currentContent} />
            ) : (
              <p className="text-zinc-500 italic font-mono text-xs">
                No markdown content to preview.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
