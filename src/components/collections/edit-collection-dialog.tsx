"use client";

import {
  CollectionFormDialog,
  type CollectionFormTarget,
} from "@/components/collections/collection-form-dialog";

export interface EditCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: CollectionFormTarget;
}

export function EditCollectionDialog({
  open,
  onOpenChange,
  collection,
}: EditCollectionDialogProps) {
  return (
    <CollectionFormDialog
      mode="edit"
      open={open}
      onOpenChange={onOpenChange}
      collection={collection}
    />
  );
}
