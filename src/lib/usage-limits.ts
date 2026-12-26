import { prisma } from "@/lib/prisma";
import { isProType } from "@/lib/item-utils";

export const FREE_TIER_LIMITS = {
  MAX_ITEMS: 50,
  MAX_COLLECTIONS: 3,
} as const;

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Queries the database to determine whether a user has an active Pro subscription.
 */
export async function getUserProStatus(userId: string): Promise<boolean> {
  if (!userId) {
    return false;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPro: true },
  });

  return Boolean(user?.isPro);
}

/**
 * Checks whether a user is entitled to create a new item of the given type.
 */
export async function canCreateItem(
  userId: string,
  itemTypeName: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  if (isProType(itemTypeName)) {
    return {
      allowed: false,
      reason:
        "File and image uploads require DevStash Pro. Upgrade in Settings.",
    };
  }

  const itemCount = await prisma.item.count({
    where: { userId },
  });

  if (itemCount >= FREE_TIER_LIMITS.MAX_ITEMS) {
    return {
      allowed: false,
      reason: `Free tier limit reached (${FREE_TIER_LIMITS.MAX_ITEMS} items). Upgrade to DevStash Pro for unlimited items.`,
    };
  }

  return { allowed: true };
}

/**
 * Checks whether a user is entitled to create a new collection.
 */
export async function canCreateCollection(
  userId: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  const collectionCount = await prisma.collection.count({
    where: { userId },
  });

  if (collectionCount >= FREE_TIER_LIMITS.MAX_COLLECTIONS) {
    return {
      allowed: false,
      reason: `Free tier limit reached (${FREE_TIER_LIMITS.MAX_COLLECTIONS} collections). Upgrade to DevStash Pro for unlimited collections.`,
    };
  }

  return { allowed: true };
}

/**
 * Checks whether a user is entitled to use AI features (Pro-only).
 */
export async function canUseAiFeature(
  userId: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: "AI features require DevStash Pro. Upgrade in Settings.",
  };
}
