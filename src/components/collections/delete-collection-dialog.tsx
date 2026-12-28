"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";

export interface DeleteCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collectionName?: string;
  itemCount?: number;
  onConfirm: () => Promise<void> | void;
  isDeleting?: boolean;
}

export function DeleteCollectionDialog({
  open,
  onOpenChange,
  collectionName,
  itemCount,
  onConfirm,
  isDeleting = false,
}: DeleteCollectionDialogProps) {
  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Collection"
      cancelAutoFocus
      description={
        <>
          Are you sure you want to delete{" "}
          <span className="font-semibold text-foreground">
            {collectionName ? `"${collectionName}"` : "this collection"}
          </span>
          ? This action cannot be undone.{" "}
          {itemCount !== undefined && itemCount > 0 ? (
            <>
              All{" "}
              <span className="font-medium text-foreground">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>{" "}
              inside will NOT be deleted — they will simply no longer exist in
              this collection.
            </>
          ) : (
            "Items in this collection will NOT be deleted — they will simply no longer exist in this collection."
          )}
        </>
      }
      onConfirm={onConfirm}
      isDeleting={isDeleting}
    />
  );
}
