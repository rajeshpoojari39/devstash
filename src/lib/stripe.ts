import Stripe from "stripe";

export type BillingInterval = "monthly" | "yearly";

let stripeClient: Stripe | null = null;

/**
 * Returns a lazy-initialized Stripe singleton configured with `STRIPE_SECRET_KEY`.
 */
export function getStripe(): Stripe {
  if (stripeClient) {
    return stripeClient;
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY environment variable is not configured.");
  }

  stripeClient = new Stripe(secretKey);
  return stripeClient;
}

/**
 * Resolves the Stripe Price ID for the requested billing interval.
 */
export function getStripePriceId(interval: BillingInterval): string {
  const priceId =
    interval === "yearly"
      ? process.env.STRIPE_PRICE_ID_YEARLY
      : process.env.STRIPE_PRICE_ID_MONTHLY;

  if (!priceId) {
    const envName =
      interval === "yearly"
        ? "STRIPE_PRICE_ID_YEARLY"
        : "STRIPE_PRICE_ID_MONTHLY";
    throw new Error(`${envName} environment variable is not configured.`);
  }

  return priceId;
}

/**
 * Returns the application's base URL for Stripe checkout and portal redirects.
 */
export function getAppBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return rawUrl.replace(/\/+$/, "");
}
