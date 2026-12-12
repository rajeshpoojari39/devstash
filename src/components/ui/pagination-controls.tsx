import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  buildPageHref,
  getVisiblePageNumbers,
} from "@/lib/pagination";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  className?: string;
}

/**
 * Reusable numbered pagination bar with Previous/Next links.
 * Renders as a Server Component using Next.js `<Link>`.
 * Greys out and disables Previous/Next when unavailable.
 */
export function PaginationControls({
  currentPage,
  totalPages,
  basePath,
  className,
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const visiblePages = getVisiblePageNumbers(currentPage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex items-center justify-center gap-1.5 pt-4",
        className,
      )}
    >
      {/* Previous Link */}
      {hasPrevious ? (
        <Link
          href={buildPageHref(basePath, currentPage - 1)}
          rel="prev"
          aria-label="Go to previous page"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 gap-1 px-3 text-muted-foreground hover:text-foreground",
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 gap-1 px-3 pointer-events-none opacity-45 text-muted-foreground select-none",
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      {/* Numbered Page Links */}
      <div className="flex items-center gap-1">
        {visiblePages.map((entry, index) => {
          if (entry === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center text-muted-foreground"
              >
                <MoreHorizontal className="h-4 w-4" />
              </span>
            );
          }

          const isActive = entry === currentPage;

          return (
            <Link
              key={entry}
              href={buildPageHref(basePath, entry)}
              aria-label={`Page ${entry}`}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                buttonVariants({
                  variant: isActive ? "default" : "outline",
                  size: "sm",
                }),
                "h-9 min-w-9 px-2.5 font-mono text-xs tabular-nums",
                !isActive && "text-muted-foreground hover:text-foreground",
              )}
            >
              {entry}
            </Link>
          );
        })}
      </div>

      {/* Next Link */}
      {hasNext ? (
        <Link
          href={buildPageHref(basePath, currentPage + 1)}
          rel="next"
          aria-label="Go to next page"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 gap-1 px-3 text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 gap-1 px-3 pointer-events-none opacity-45 text-muted-foreground select-none",
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
