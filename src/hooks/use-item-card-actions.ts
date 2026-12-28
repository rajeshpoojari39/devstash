"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  deleteItem as deleteItemAction,
  toggleItemFavorite,
} from "@/actions/items";
import { DashboardItem } from "@/lib/db/items";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useOptimisticFavorite } from "@/hooks/use-optimistic-favorite";

interface UseItemCardActionsOptions {
  item: DashboardItem;
  copyText?: string | null;
  copySuccessMessage?: string;
  entityLabel?: string;
}

/**
 * Shared client action state for item cards and list rows:
 * optimistic favorite toggle, clipboard copy, and delete confirmation flow.
 */
export function useItemCardActions({
  item,
  copyText,
  copySuccessMessage,
  entityLabel = "Item",
}: UseItemCardActionsOptions) {
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const { copied, copy } = useCopyToClipboard({
    successMessage: copySuccessMessage,
  });

  const handleToggleFavoriteAction = React.useCallback(
    (nextState: boolean) => toggleItemFavorite(item.id, nextState),
    [item.id],
  );

  const { isFavorite, isTogglingFavorite, toggleFavorite } =
    useOptimisticFavorite({
      initialValue: item.isFavorite,
      onToggle: handleToggleFavoriteAction,
    });

  const handleCopy = React.useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const text =
        copyText ??
        (item.content || item.url || item.fileUrl || item.title);
      await copy(text);
    },
    [copy, copyText, item.content, item.url, item.fileUrl, item.title],
  );

  const handleDelete = React.useCallback(async () => {
    setIsDeleting(true);
    try {
      const result = await deleteItemAction(item.id);
      if (result.success) {
        setIsDeleteDialogOpen(false);
        toast.success(`${entityLabel} deleted successfully`);
        router.refresh();
      } else {
        toast.error(
          result.error || `Failed to delete ${entityLabel.toLowerCase()}`,
        );
      }
    } catch (err) {
      console.error(`Failed to delete ${entityLabel.toLowerCase()}:`, err);
      toast.error(
        `An unexpected error occurred while deleting the ${entityLabel.toLowerCase()}.`,
      );
    } finally {
      setIsDeleting(false);
    }
  }, [item.id, entityLabel, router]);

  return {
    isFavorite,
    isTogglingFavorite,
    handleToggleFavorite: toggleFavorite,
    copied,
    handleCopy,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDelete,
  };
}
