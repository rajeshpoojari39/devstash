"use client";

import * as React from "react";
import { toast } from "sonner";

export type BillingInterval = "monthly" | "yearly";

/**
 * Handles Stripe Checkout session creation and Stripe Customer Portal redirects.
 */
export function useStripeCheckout() {
  const [isLoading, setIsLoading] = React.useState(false);

  const startCheckout = React.useCallback(async (interval: BillingInterval) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval }),
      });

      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        toast.error(data.error ?? "Failed to start checkout session.");
        return;
      }

      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openBillingPortal = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
      });

      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        toast.error(data.error ?? "Failed to open billing portal.");
        return;
      }

      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    startCheckout,
    openBillingPortal,
  };
}
