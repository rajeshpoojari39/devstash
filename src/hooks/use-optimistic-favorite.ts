"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ActionResult } from "@/types/action";

interface UseOptimisticFavoriteOptions<T> {
  initialValue: boolean;
  onToggle: (nextState: boolean) => Promise<ActionResult<T>>;
  errorMessage?: string;
}

/**
 * Manages optimistic favorite toggling with React `useOptimistic` and `useTransition`.
 */
export function useOptimisticFavorite<T>({
  initialValue,
  onToggle,
  errorMessage = "Failed to update favorite status",
}: UseOptimisticFavoriteOptions<T>) {
  const router = useRouter();
  const [isFavorite, setOptimisticFavorite] = React.useOptimistic(
    initialValue,
    (_current: boolean, next: boolean) => next,
  );
  const [isTogglingFavorite, startTransition] = React.useTransition();

  const toggleFavorite = React.useCallback(
    (e?: React.MouseEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (isTogglingFavorite) return;

      const nextState = !isFavorite;
      startTransition(async () => {
        setOptimisticFavorite(nextState);
        try {
          const result = await onToggle(nextState);
          if (result.success) {
            toast.success(
              nextState ? "Added to favorites" : "Removed from favorites",
            );
            router.refresh();
          } else {
            toast.error(result.error || errorMessage);
          }
        } catch (err) {
          console.error("Failed to toggle favorite status:", err);
          toast.error(errorMessage);
        }
      });
    },
    [
      isTogglingFavorite,
      isFavorite,
      onToggle,
      errorMessage,
      router,
      setOptimisticFavorite,
    ],
  );

  return {
    isFavorite,
    isTogglingFavorite,
    toggleFavorite,
  };
}
