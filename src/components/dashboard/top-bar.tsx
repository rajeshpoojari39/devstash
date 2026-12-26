"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft, Search, Plus, FolderPlus, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { DevStashLogo } from "@/components/brand/logo";
import { CreateItemDialog, CreateItemType } from "@/components/items/create-item-dialog";
import { CreateCollectionDialog } from "@/components/collections/create-collection-dialog";
import { CommandPalette } from "@/components/search/command-palette";
import type { GlobalSearchData } from "@/lib/db/search";
import { useSidebar } from "./sidebar-context";

interface TopBarProps {
  searchData?: GlobalSearchData;
  isPro?: boolean;
}

const EMPTY_SEARCH_DATA: GlobalSearchData = {
  items: [],
  collections: [],
};

export function TopBar({
  searchData = EMPTY_SEARCH_DATA,
  isPro = false,
}: TopBarProps) {
  const { toggleSidebar, toggleMobileOpen } = useSidebar();
  const pathname = usePathname();
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isCreateCollectionOpen, setIsCreateCollectionOpen] =
    React.useState(false);
  const [isCommandOpen, setIsCommandOpen] = React.useState(false);

  // Derive defaultType from current URL if on a specific /items/[type] route
  const defaultType: CreateItemType = React.useMemo(() => {
    if (!pathname) return "snippet";
    const match = pathname.match(/^\/items\/([a-z]+)/i);
    if (match) {
      const slug = match[1].toLowerCase();
      if (slug.includes("prompt")) return "prompt";
      if (slug.includes("command")) return "command";
      if (slug.includes("note")) return "note";
      if (slug.includes("link")) return "link";
      if (slug.includes("snippet")) return "snippet";
      if (slug.includes("file")) return "file";
      if (slug.includes("image")) return "image";
    }
    return "snippet";
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Left side: Logo, Toggle, and Search */}
        <div className="flex h-full items-center min-w-0 flex-1">
          {/* Desktop: Logo container with exact w-64 width matching sidebar */}
          <div className="hidden md:flex h-full w-64 items-center px-5 border-r border-border shrink-0">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 transition-opacity hover:opacity-90"
            >
              <DevStashLogo size="md" showText={true} />
            </Link>
          </div>

          {/* Desktop: Toggle button container with right border */}
          <div className="hidden md:flex h-full w-14 items-center justify-center border-r border-border shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile: Toggle button & Logo with full text */}
          <div className="flex md:hidden items-center gap-1.5 px-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-md text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
              onClick={toggleMobileOpen}
              aria-label="Open navigation menu"
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 transition-opacity hover:opacity-90 shrink-0"
            >
              <DevStashLogo size="sm" showText={true} />
            </Link>
          </div>

          {/* Search Input Container (sm and up) */}
          <div className="hidden sm:flex items-center px-4 min-w-0 flex-1 max-w-sm md:max-w-md lg:max-w-lg">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                type="search"
                placeholder="Search items & collections..."
                aria-label="Search items and collections"
                onClick={() => setIsCommandOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsCommandOpen(true);
                  }
                }}
                className="h-9 w-full cursor-pointer rounded-md border border-border/80 bg-muted/30 pl-9 pr-3 lg:pr-12 text-sm placeholder:text-muted-foreground/60 hover:bg-muted/50 focus-visible:bg-background/80 focus-visible:border-ring focus-visible:ring-1"
                readOnly
              />
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden lg:block">
                <kbd className="inline-flex h-5 select-none items-center gap-0.5 rounded border border-border/70 bg-muted/60 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  <span className="text-xs">⌘</span>K
                </kbd>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Action buttons */}
        <div className="flex items-center gap-1 sm:gap-2 pr-2.5 sm:pr-4 md:pr-6 shrink-0">
          {!isPro && (
            <Link
              href="/upgrade"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-8 sm:h-9 gap-1.5 rounded-md px-2 sm:px-2.5 text-xs sm:text-sm font-normal text-muted-foreground hover:text-foreground shrink-0"
              )}
            >
              <Sparkles className="hidden sm:inline h-3.5 w-3.5 text-indigo-400" />
              <span>Upgrade</span>
            </Link>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsCommandOpen(true)}
            aria-label="Search items and collections"
            className="sm:hidden h-8 w-8 rounded-md border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreateCollectionOpen(true)}
            aria-label="New Collection"
            className="inline-flex h-8 w-8 sm:w-auto sm:h-9 gap-1.5 rounded-md border-border/80 bg-background px-0 sm:px-2 lg:px-3 text-xs sm:text-sm font-normal text-foreground hover:bg-muted shrink-0 cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden lg:inline">New Collection</span>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="h-8 sm:h-9 gap-1 sm:gap-1.5 rounded-md bg-white text-black px-2.5 sm:px-3 text-xs sm:text-sm font-medium hover:bg-neutral-200 shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">New Item</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </header>

      {/* Create Item Dialog */}
      <CreateItemDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        defaultType={defaultType}
        isPro={isPro}
      />

      {/* Create Collection Dialog */}
      <CreateCollectionDialog
        open={isCreateCollectionOpen}
        onOpenChange={setIsCreateCollectionOpen}
      />

      {/* Global Command Palette */}
      <CommandPalette
        open={isCommandOpen}
        onOpenChange={setIsCommandOpen}
        searchData={searchData}
      />
    </>
  );
}
