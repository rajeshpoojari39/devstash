"use client";

import * as React from "react";
import { Check, Copy, Crown, Loader2, Sparkles } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ProAiActionButtonProps {
  isPro: boolean;
  isLoading: boolean;
  label: string;
  loadingLabel: string;
  proTitle: string;
  ariaLabel: string;
  proLockedAriaLabel: string;
  onClick: () => void;
}

/**
 * Shared Pro-gated AI action trigger button used in CodeEditor and MarkdownEditor headers.
 */
export function ProAiActionButton({
  isPro,
  isLoading,
  label,
  loadingLabel,
  proTitle,
  ariaLabel,
  proLockedAriaLabel,
  onClick,
}: ProAiActionButtonProps) {
  if (isPro) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer select-none disabled:opacity-60 disabled:cursor-not-allowed",
          "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent",
        )}
        title={proTitle}
        aria-label={ariaLabel}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
            <span>{loadingLabel}</span>
          </>
        ) : (
          <>
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>{label}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent transition-colors cursor-pointer select-none"
            aria-label={proLockedAriaLabel}
          >
            <Crown className="h-3.5 w-3.5 text-amber-400" />
            <span>{label}</span>
          </button>
        }
      />
      <TooltipContent side="top">
        AI features require Pro subscription
      </TooltipContent>
    </Tooltip>
  );
}

interface EditorCopyButtonProps {
  copied: boolean;
  onCopy: () => void;
  title: string;
  ariaLabel: string;
}

/**
 * Shared clipboard copy button for editor window headers.
 */
export function EditorCopyButton({
  copied,
  onCopy,
  title,
  ariaLabel,
}: EditorCopyButtonProps) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer select-none",
        copied
          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent",
      )}
      title={copied ? "Copied to clipboard!" : title}
      aria-label={ariaLabel}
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
  );
}

interface EditorWindowHeaderProps {
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * macOS-style editor window header bar with window dots and left/right action slots.
 */
export function EditorWindowHeader({
  leftSlot,
  rightSlot,
  className,
}: EditorWindowHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-3.5 py-2 border-b select-none shrink-0 gap-2",
        className,
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56] border border-[#e0443e]/40 shadow-xs" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e] border border-[#dea123]/40 shadow-xs" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f] border border-[#1aab29]/40 shadow-xs" />
        </div>
        {leftSlot}
      </div>
      <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>
    </div>
  );
}
