"use client";

import * as React from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { generateItemDescription } from "@/actions/ai";
import type { CreateItemType } from "@/components/items/create-item-dialog";
import { cn } from "@/lib/utils";

interface AiDescriptionButtonProps {
  isPro: boolean;
  title?: string;
  content?: string;
  url?: string;
  language?: string;
  fileName?: string;
  type: CreateItemType;
  onGenerated: (description: string) => void;
  disabled?: boolean;
  className?: string;
}

export function AiDescriptionButton({
  isPro,
  title = "",
  content = "",
  url = "",
  language = "",
  fileName = "",
  type,
  onGenerated,
  disabled = false,
  className,
}: AiDescriptionButtonProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  if (!isPro) {
    return null;
  }

  const hasSourceInfo = Boolean(
    title.trim() || content.trim() || url.trim() || fileName.trim(),
  );

  const handleGenerate = async () => {
    if (!hasSourceInfo) {
      toast.error(
        "Please enter a title, content, URL, or file before generating a description.",
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await generateItemDescription({
        title: title.trim(),
        content,
        url: url.trim(),
        language: language.trim(),
        fileName: fileName.trim(),
        type,
      });

      if (!result.success || !result.data) {
        toast.error(result.error || "Failed to generate description.");
        return;
      }

      onGenerated(result.data);
    } catch {
      toast.error("Failed to generate description. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleGenerate}
      disabled={disabled || isLoading || !hasSourceInfo}
      aria-label="Generate description with AI"
      title="Generate description with AI"
      className={cn(
        "h-6 w-6 p-0 text-muted-foreground hover:text-foreground cursor-pointer",
        className,
      )}
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
      )}
    </Button>
  );
}
