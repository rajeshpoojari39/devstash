"use client";

import * as React from "react";
import {
  Star,
  Copy,
  Check,
  MoreHorizontal,
  ExternalLink,
  Trash2,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ItemFavoriteButtonProps {
  isFavorite: boolean;
  isTogglingFavorite: boolean;
  onToggle: (e: React.MouseEvent) => void;
  size?: "icon" | "icon-sm";
  className?: string;
}

/**
 * Shared favorite star button for item cards and file list rows.
 */
export function ItemFavoriteButton({
  isFavorite,
  isTogglingFavorite,
  onToggle,
  size = "icon",
  className,
}: ItemFavoriteButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size={size}
      disabled={isTogglingFavorite}
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "cursor-pointer transition-opacity",
        isFavorite
          ? "text-amber-400 hover:text-amber-300 opacity-100"
          : "text-muted-foreground hover:text-amber-400 opacity-70 group-hover:opacity-100",
        className,
      )}
    >
      <Star
        className={cn(
          "h-4 w-4",
          isFavorite && "fill-amber-400 text-amber-400",
        )}
      />
    </Button>
  );
}

interface ItemActionsMenuProps {
  onView: () => void;
  onCopy: (e: React.MouseEvent) => void;
  copied?: boolean;
  onDelete: () => void;
  downloadUrl?: string;
  triggerLabel?: string;
  triggerSize?: "icon" | "icon-sm";
  triggerClassName?: string;
  contentClassName?: string;
  viewLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  showCopyCheck?: boolean;
}

/**
 * Shared dropdown menu for item actions (View, Copy, Download, Delete).
 */
export function ItemActionsMenu({
  onView,
  onCopy,
  copied = false,
  onDelete,
  downloadUrl,
  triggerLabel = "Item actions",
  triggerSize = "icon",
  triggerClassName = "h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer",
  contentClassName = "w-36",
  viewLabel = "View",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  showCopyCheck = false,
}: ItemActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(e) => e.stopPropagation()}
        render={
          <Button
            variant="ghost"
            size={triggerSize}
            onClick={(e) => e.stopPropagation()}
            className={triggerClassName}
            aria-label={triggerLabel}
          />
        }
      >
        <MoreHorizontal className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={contentClassName}>
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <ExternalLink className="h-4 w-4" />
          <span>{viewLabel}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onCopy}
          className="flex items-center gap-2 cursor-pointer"
        >
          {showCopyCheck && copied ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{showCopyCheck && copied ? copiedLabel : copyLabel}</span>
        </DropdownMenuItem>
        {downloadUrl && (
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              window.open(downloadUrl, "_blank");
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="flex items-center gap-2 text-destructive cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
