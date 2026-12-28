"use client";

import * as React from "react";
import { toast } from "sonner";

interface UseCopyToClipboardOptions {
  timeoutMs?: number;
  successMessage?: string;
}

/**
 * Manages clipboard copying with a timed `copied` boolean state and optional toast feedback.
 */
export function useCopyToClipboard(options: UseCopyToClipboardOptions = {}) {
  const { timeoutMs = 2000, successMessage } = options;
  const [copied, setCopied] = React.useState(false);

  const copy = React.useCallback(
    async (text: string | null | undefined): Promise<boolean> => {
      if (
        !text ||
        typeof navigator === "undefined" ||
        !navigator.clipboard
      ) {
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), timeoutMs);
        if (successMessage) {
          toast.success(successMessage);
        }
        return true;
      } catch (err) {
        console.error("Failed to copy text to clipboard:", err);
        return false;
      }
    },
    [timeoutMs, successMessage],
  );

  return { copied, copy };
}
