import type { Metadata } from "next";
import { requireAuthenticatedUserId } from "@/lib/auth";
import { getSidebarData } from "@/lib/db/items";
import { UpgradeView } from "@/components/upgrade/upgrade-view";

export const metadata: Metadata = {
  title: "Upgrade - DevStash",
  description:
    "Upgrade to DevStash Pro for unlimited items, collections, file uploads, and AI features.",
};

export const dynamic = "force-dynamic";

export default async function UpgradePage() {
  const userId = await requireAuthenticatedUserId("/upgrade");
  const sidebarData = await getSidebarData(userId);

  return <UpgradeView isPro={sidebarData.user?.isPro ?? false} />;
}
