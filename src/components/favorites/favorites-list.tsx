"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Folder,
  Hash,
  Layers,
  Star,
  Type,
} from "lucide-react";
import { DashboardCollection } from "@/lib/db/collections";
import { DashboardItem } from "@/lib/db/items";
import {
  CollectionSortBy,
  FavoriteSortBy,
  SortDirection,
  getDefaultCollectionSortDirection,
  getDefaultSortDirection,
  sortFavoriteCollections,
  sortFavoriteItems,
} from "@/lib/favorites-sort";
import { CollectionCard } from "@/components/dashboard/collection-card";
import { ItemCard } from "@/components/dashboard/item-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FavoritesListProps {
  items: DashboardItem[];
  collections: DashboardCollection[];
}

interface SortOption<T extends string> {
  value: T;
  label: string;
  icon: React.ElementType;
}

const ITEM_SORT_OPTIONS: SortOption<FavoriteSortBy>[] = [
  { value: "date", label: "Date", icon: Calendar },
  { value: "name", label: "Name", icon: Type },
  { value: "type", label: "Item Type", icon: Layers },
];

const COLLECTION_SORT_OPTIONS: SortOption<CollectionSortBy>[] = [
  { value: "date", label: "Date", icon: Calendar },
  { value: "name", label: "Name", icon: Type },
  { value: "items", label: "Items", icon: Hash },
];

interface SortBarProps<T extends string> {
  label: string;
  options: SortOption<T>[];
  sortBy: T;
  sortDirection: SortDirection;
  onSortChange: (nextSortBy: T) => void;
}

function SortBar<T extends string>({
  label,
  options,
  sortBy,
  sortDirection,
  onSortChange,
}: SortBarProps<T>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/40 px-3.5 py-2.5">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <ArrowUpDown className="h-3.5 w-3.5" />
        <span>Sort by</span>
      </div>

      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label={label}
      >
        {options.map((option) => {
          const Icon = option.icon;
          const isActive = sortBy === option.value;
          const DirectionIcon = sortDirection === "asc" ? ArrowUp : ArrowDown;

          return (
            <Button
              key={option.value}
              type="button"
              variant={isActive ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onSortChange(option.value)}
              aria-pressed={isActive}
              title={
                isActive
                  ? `Sorted by ${option.label} (${sortDirection === "asc" ? "ascending" : "descending"}). Click to reverse.`
                  : `Sort by ${option.label}`
              }
              className={cn(
                "h-8 gap-1.5 px-2.5 text-xs cursor-pointer",
                isActive
                  ? "font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{option.label}</span>
              {isActive && (
                <DirectionIcon
                  className="h-3 w-3 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function FavoritesList({ items, collections }: FavoritesListProps) {
  const [itemSortBy, setItemSortBy] = React.useState<FavoriteSortBy>("date");
  const [itemSortDirection, setItemSortDirection] =
    React.useState<SortDirection>("desc");

  const [collectionSortBy, setCollectionSortBy] =
    React.useState<CollectionSortBy>("date");
  const [collectionSortDirection, setCollectionSortDirection] =
    React.useState<SortDirection>("desc");

  const sortedItems = React.useMemo(
    () => sortFavoriteItems(items, itemSortBy, itemSortDirection),
    [items, itemSortBy, itemSortDirection],
  );

  const sortedCollections = React.useMemo(
    () =>
      sortFavoriteCollections(
        collections,
        collectionSortBy,
        collectionSortDirection,
      ),
    [collections, collectionSortBy, collectionSortDirection],
  );

  const handleItemSortChange = (nextSortBy: FavoriteSortBy) => {
    if (nextSortBy === itemSortBy) {
      setItemSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setItemSortBy(nextSortBy);
    setItemSortDirection(getDefaultSortDirection(nextSortBy));
  };

  const handleCollectionSortChange = (nextSortBy: CollectionSortBy) => {
    if (nextSortBy === collectionSortBy) {
      setCollectionSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setCollectionSortBy(nextSortBy);
    setCollectionSortDirection(getDefaultCollectionSortDirection(nextSortBy));
  };

  if (items.length === 0 && collections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/30 p-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/60 bg-muted/40 text-amber-400 shadow-xs mb-4">
          <Star className="h-8 w-8 opacity-80" />
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          No favorites yet
        </h2>

        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm">
          Star any item or collection to save it here for quick access.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex items-center gap-2",
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Favorite Collections Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Folder className="h-4 w-4 text-amber-400" />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Collections
          </h2>
          <Badge
            variant="outline"
            className="h-5 px-2 text-xs font-mono text-muted-foreground border-border/80"
          >
            {collections.length}
          </Badge>
        </div>

        {collections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/80 bg-card/20 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No favorite collections yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <SortBar
              label="Sort favorite collections"
              options={COLLECTION_SORT_OPTIONS}
              sortBy={collectionSortBy}
              sortDirection={collectionSortDirection}
              onSortChange={handleCollectionSortChange}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedCollections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Favorite Items Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-400" />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Items
          </h2>
          <Badge
            variant="outline"
            className="h-5 px-2 text-xs font-mono text-muted-foreground border-border/80"
          >
            {items.length}
          </Badge>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/80 bg-card/20 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No favorite items yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <SortBar
              label="Sort favorite items"
              options={ITEM_SORT_OPTIONS}
              sortBy={itemSortBy}
              sortDirection={itemSortDirection}
              onSortChange={handleItemSortChange}
            />

            <div className="space-y-2.5">
              {sortedItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
