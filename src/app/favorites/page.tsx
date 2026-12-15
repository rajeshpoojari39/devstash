import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { requireAuthenticatedUserId } from "@/lib/auth";
import { getFavoriteCollections } from "@/lib/db/collections";
import { getFavoriteItems } from "@/lib/db/items";
import { Badge } from "@/components/ui/badge";
import { FavoritesList } from "@/components/favorites/favorites-list";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Favorites | DevStash",
  description: "Browse and sort your favorited collections and items.",
};

export default async function FavoritesPage() {
  const targetUserId = await requireAuthenticatedUserId("/favorites");
  const [favoriteItems, favoriteCollections] = await Promise.all([
    getFavoriteItems(targetUserId),
    getFavoriteCollections(targetUserId),
  ]);
  const totalFavorites = favoriteItems.length + favoriteCollections.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header Section */}
      <div className="space-y-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link
            href="/dashboard"
            className="hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-50 shrink-0" />
          <span className="text-foreground font-medium">Favorites</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-border/60">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-muted/40 text-amber-400 shadow-xs">
              <Star className="h-6 w-6 fill-amber-400/20" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  Favorites
                </h1>
                <Badge
                  variant="outline"
                  className="h-5 px-2 text-xs font-mono text-muted-foreground border-border/80"
                >
                  {totalFavorites}{" "}
                  {totalFavorites === 1 ? "favorite" : "favorites"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Quick access to your starred collections and items
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Favorited Collections & Items with Client-Side Sorting */}
      <FavoritesList
        items={favoriteItems}
        collections={favoriteCollections}
      />
    </div>
  );
}
