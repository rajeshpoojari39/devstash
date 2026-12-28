"use client";

import * as React from "react";
import Image from "next/image";
import {
  Code,
  Sparkles,
  Terminal,
  StickyNote,
  File,
  Image as ImageIcon,
  Link as LinkIcon,
  Pin,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteItemDialog } from "@/components/items/delete-item-dialog";
import {
  ItemActionsMenu,
  ItemFavoriteButton,
} from "@/components/items/item-actions";
import { DashboardItem } from "@/lib/db/items";
import { useItemDrawer } from "@/components/items/item-drawer-context";
import { useItemCardActions } from "@/hooks/use-item-card-actions";
import { formatFileSize, formatShortDate } from "@/lib/item-utils";

export type Item = DashboardItem;

interface ItemCardProps {
  item: DashboardItem;
}

const typeIconMap: Record<string, React.ElementType> = {
  snippet: Code,
  code: Code,
  prompt: Sparkles,
  sparkles: Sparkles,
  command: Terminal,
  terminal: Terminal,
  note: StickyNote,
  stickynote: StickyNote,
  file: File,
  image: ImageIcon,
  link: LinkIcon,
};

export function ItemCard({ item }: ItemCardProps) {
  const { openDrawer } = useItemDrawer();
  const {
    isFavorite,
    isTogglingFavorite,
    handleToggleFavorite,
    copied,
    handleCopy,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDelete,
  } = useItemCardActions({ item });

  const itemType = item.itemType || {
    name: "snippet",
    icon: "Code",
    color: "#3b82f6",
  };

  const iconKey = (itemType.icon || itemType.name || "code").toLowerCase();
  const Icon =
    typeIconMap[iconKey] || typeIconMap[itemType.name.toLowerCase()] || Code;

  const isImage =
    itemType.name.toLowerCase() === "image" ||
    Boolean(item.fileName && /\.(png|jpe?g|gif|webp|svg)$/i.test(item.fileName));

  const downloadUrl = item.fileUrl
    ? `/api/download?key=${encodeURIComponent(item.fileUrl)}&filename=${encodeURIComponent(item.fileName || "download")}`
    : undefined;

  const handleCardClick = () => {
    openDrawer(item.id);
  };

  return (
    <div
      className="group relative flex flex-col justify-between gap-3 rounded-xl border border-border/80 border-l-2 bg-card/60 p-4 backdrop-blur transition-all duration-200 hover:border-border hover:bg-card/90"
      style={{ borderLeftColor: itemType.color || "#3b82f6" }}
    >
      {/* Main info area: Type Icon + Title, Description, Tags */}
      <div className="flex items-start gap-3.5 min-w-0 w-full">
        {/* Type Icon Container */}
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/40"
          style={{ color: itemType.color }}
        >
          <Icon className="h-5 w-5" />
        </div>

        {/* Info Area */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={handleCardClick}
              className="min-w-0 text-left cursor-pointer after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
            >
              <span className="block min-w-0 truncate font-medium text-sm sm:text-base text-foreground group-hover:text-primary transition-colors">
                {item.title}
              </span>
            </button>

            {item.isPinned && (
              <Pin
                className="h-3.5 w-3.5 text-muted-foreground rotate-45 shrink-0"
                aria-label="Pinned"
              />
            )}
          </div>

          {item.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {item.description}
            </p>
          )}

          {/* Tags & Metadata */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {item.language && (
              <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-mono font-medium text-primary">
                <Code className="h-3 w-3 shrink-0" aria-hidden="true" />
                {item.language}
              </span>
            )}
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md bg-muted/80 px-2 py-0.5 text-[11px] font-normal text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
            {item.fileSize && (
              <span className="inline-flex items-center rounded-md bg-muted/80 px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
                {formatFileSize(item.fileSize)}
              </span>
            )}
          </div>
        </div>

        {/* Compact Right-Side Thumbnail for Image Items */}
        {isImage && item.fileUrl && (
          <div className="relative h-16 w-28 sm:h-18 sm:w-32 aspect-video shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/20 [isolation:isolate] [transform:translateZ(0)] self-start">
            <Image
              src={item.fileUrl}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 112px, 128px"
              className="object-cover transform-gpu will-change-transform [backface-visibility:hidden] [transform:translateZ(0)] group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
      </div>

      {/* Bottom action row: Date and Quick Actions */}
      <div
        className="relative z-10 flex items-center justify-between shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-xs text-muted-foreground font-mono">
          {formatShortDate(item.createdAt)}
        </span>

        <div className="flex items-center gap-0.5 -my-2 -mr-2">
          <ItemFavoriteButton
            isFavorite={isFavorite}
            isTogglingFavorite={isTogglingFavorite}
            onToggle={handleToggleFavorite}
            className="h-11 w-11"
          />

          {/* Copy Button */}
          {(item.content || item.url || item.fileUrl) && (
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 text-muted-foreground hover:text-foreground opacity-80 group-hover:opacity-100 transition-opacity cursor-pointer"
              onClick={handleCopy}
              title={copied ? "Copied!" : "Copy"}
              aria-label="Copy item content"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          )}

          <ItemActionsMenu
            onView={() => openDrawer(item.id)}
            onCopy={handleCopy}
            onDelete={() => setIsDeleteDialogOpen(true)}
            downloadUrl={downloadUrl}
            triggerClassName="h-11 w-11 text-muted-foreground hover:text-foreground cursor-pointer"
          />
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteItemDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        itemTitle={item.title}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
