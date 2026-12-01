"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Code, Folder } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useItemDrawer } from "@/components/items/item-drawer-context";
import { extractSearchLabel, itemTypeIconMap } from "@/lib/item-utils";
import { scoreSearchMatch } from "@/lib/search-utils";
import type { GlobalSearchData } from "@/lib/db/search";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  searchData: GlobalSearchData;
}

const commandFilter = (
  value: string,
  search: string,
  keywords?: string[],
): number => {
  return scoreSearchMatch(extractSearchLabel(value), search, keywords);
};

export function CommandPalette({
  open,
  onOpenChange,
  searchData,
}: CommandPaletteProps) {
  const router = useRouter();
  const { openDrawer } = useItemDrawer();
  const [query, setQuery] = React.useState("");

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setQuery("");
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        handleOpenChange(!open);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleOpenChange]);

  const handleSelectItem = (itemId: string) => {
    handleOpenChange(false);
    openDrawer(itemId);
  };

  const handleSelectCollection = (collectionId: string) => {
    handleOpenChange(false);
    router.push(`/collections/${collectionId}`);
  };

  const { items, collections } = searchData;
  const hasItems = items.length > 0;
  const hasCollections = collections.length > 0;

  return (
    <CommandDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Search DevStash"
      description="Fuzzy search across your items and collections."
      commandProps={{
        filter: commandFilter,
        loop: true,
      }}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search items and collections..."
        autoFocus
      />
      <CommandList>
        <CommandEmpty>No matching items or collections found.</CommandEmpty>

        {hasItems && (
          <CommandGroup heading="Items">
            {items.map((item) => {
              const Icon =
                itemTypeIconMap[item.typeIcon] ||
                itemTypeIconMap[item.type.toLowerCase()] ||
                Code;

              return (
                <CommandItem
                  key={item.id}
                  value={`item::${item.id}::${item.title}`}
                  keywords={[
                    item.type,
                    ...(item.contentPreview ? [item.contentPreview] : []),
                  ]}
                  onSelect={() => handleSelectItem(item.id)}
                  className="gap-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/60 bg-muted/40">
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{ color: item.typeColor }}
                    />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-foreground">
                      {item.title}
                    </span>
                    {item.contentPreview && (
                      <span className="truncate text-xs text-muted-foreground">
                        {item.contentPreview}
                      </span>
                    )}
                  </div>
                  <span className="ml-2 shrink-0 rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                    {item.type}
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {hasItems && hasCollections && <CommandSeparator />}

        {hasCollections && (
          <CommandGroup heading="Collections">
            {collections.map((collection) => (
              <CommandItem
                key={collection.id}
                value={`collection::${collection.id}::${collection.name}`}
                keywords={["collection"]}
                onSelect={() => handleSelectCollection(collection.id)}
                className="gap-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/60 bg-muted/40">
                  <Folder className="h-3.5 w-3.5 text-muted-foreground" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                  {collection.name}
                </span>
                <span className="ml-2 shrink-0 text-xs tabular-nums text-muted-foreground">
                  {collection.itemCount}{" "}
                  {collection.itemCount === 1 ? "item" : "items"}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>

      <div className="hidden sm:flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>
            <kbd className="rounded border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[10px]">
              ↑↓
            </kbd>{" "}
            navigate
          </span>
          <span>
            <kbd className="rounded border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[10px]">
              ↵
            </kbd>{" "}
            select
          </span>
          <span>
            <kbd className="rounded border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[10px]">
              esc
            </kbd>{" "}
            close
          </span>
        </div>
        <span>
          <kbd className="rounded border border-border/80 bg-muted/60 px-1 py-0.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </span>
      </div>
    </CommandDialog>
  );
}
