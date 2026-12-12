import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  getDashboardCollections,
  getDashboardStats,
} from "@/lib/db/collections";
import {
  getDashboardPinnedItems,
  getDashboardRecentItems,
} from "@/lib/db/items";
import {
  DASHBOARD_COLLECTIONS_LIMIT,
  DASHBOARD_RECENT_ITEMS_LIMIT,
} from "@/lib/pagination";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { CollectionsSection } from "@/components/dashboard/collections-section";
import { PinnedItemsSection } from "@/components/dashboard/pinned-items-section";
import { RecentItemsSection } from "@/components/dashboard/recent-items-section";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=/dashboard");
  }

  let targetUserId: string | undefined = session.user.id;

  if (!targetUserId && session.user.email) {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    targetUserId = user?.id;
  }

  if (!targetUserId) {
    redirect("/sign-in?callbackUrl=/dashboard");
  }

  const [collections, stats, pinnedItems, recentItems] = await Promise.all([
    getDashboardCollections(targetUserId, DASHBOARD_COLLECTIONS_LIMIT),
    getDashboardStats(targetUserId),
    getDashboardPinnedItems(targetUserId),
    getDashboardRecentItems(targetUserId, DASHBOARD_RECENT_ITEMS_LIMIT),
  ]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your developer knowledge hub
        </p>
      </div>

      {/* Summary Stats Cards */}
      <StatsCards stats={stats} />

      {/* Collections Grid */}
      <CollectionsSection collections={collections} />

      {/* Pinned Items */}
      <PinnedItemsSection items={pinnedItems} />

      {/* Recent Items List */}
      <RecentItemsSection items={recentItems} />
    </div>
  );
}
