"use client";

import { CollectionFormDialog } from "@/components/collections/collection-form-dialog";

export interface CreateCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCollectionDialog({
  open,
  onOpenChange,
}: CreateCollectionDialogProps) {
  return (
    <CollectionFormDialog
      mode="create"
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}
