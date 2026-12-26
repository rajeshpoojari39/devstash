"use client";

import * as React from "react";
import { Sparkles, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { generateAutoTags } from "@/actions/ai";
import type { CreateItemType } from "@/components/items/create-item-dialog";

interface AiTagSuggestionsProps {
  isPro: boolean;
  title: string;
  content: string;
  type: CreateItemType;
  tagsInput: string;
  onTagsChange: (nextTagsInput: string) => void;
  disabled?: boolean;
}

function parseTagsInput(tagsInput: string): string[] {
  return tagsInput
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

export function AiTagSuggestions({
  isPro,
  title,
  content,
  type,
  tagsInput,
  onTagsChange,
  disabled = false,
}: AiTagSuggestionsProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);

  if (!isPro) {
    return null;
  }

  const handleSuggest = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      toast.error("Please enter a title before suggesting tags.");
      return;
    }

    setIsLoading(true);
    try {
      const existingTags = parseTagsInput(tagsInput);
      const result = await generateAutoTags({
        title: trimmedTitle,
        content,
        type,
        existingTags,
      });

      if (!result.success) {
        toast.error(result.error || "Failed to generate tag suggestions.");
        return;
      }

      const nextSuggestions = result.data ?? [];
      if (nextSuggestions.length === 0) {
        toast.info("No new tag suggestions found.");
        return;
      }

      setSuggestions(nextSuggestions);
    } catch {
      toast.error("Failed to generate tag suggestions. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = (tag: string) => {
    const existing = parseTagsInput(tagsInput);
    const existingLower = new Set(existing.map((t) => t.toLowerCase()));
    const normalizedTag = tag.trim().toLowerCase();

    if (normalizedTag && !existingLower.has(normalizedTag)) {
      const updated = [...existing, normalizedTag];
      onTagsChange(updated.join(", "));
    }

    setSuggestions((prev) => prev.filter((t) => t !== tag));
  };

  const handleReject = (tag: string) => {
    setSuggestions((prev) => prev.filter((t) => t !== tag));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleSuggest}
          disabled={disabled || isLoading || !title.trim()}
          className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Suggesting...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Suggest Tags</span>
            </>
          )}
        </Button>
      </div>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {suggestions.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="h-auto gap-1.5 pl-2.5 pr-1.5 py-1 text-xs font-normal"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => handleAccept(tag)}
                aria-label={`Accept tag ${tag}`}
                className="rounded-sm p-0.5 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <Check className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => handleReject(tag)}
                aria-label={`Reject tag ${tag}`}
                className="rounded-sm p-0.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive transition-colors cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
