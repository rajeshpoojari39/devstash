"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";

export interface DeleteItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemTitle?: string;
  onConfirm: () => Promise<void> | void;
  isDeleting?: boolean;
}

export function DeleteItemDialog({
  open,
  onOpenChange,
  itemTitle,
  onConfirm,
  isDeleting = false,
}: DeleteItemDialogProps) {
  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Item"
      description={
        <>
          Are you sure you want to delete{" "}
          <span className="font-semibold text-foreground">
            {itemTitle ? `"${itemTitle}"` : "this item"}
          </span>
          ? This action cannot be undone and will permanently remove this item
          from your stash.
        </>
      }
      onConfirm={onConfirm}
      isDeleting={isDeleting}
    />
  );
}
