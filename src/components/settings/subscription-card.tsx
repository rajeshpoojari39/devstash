"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  CreditCard,
  Crown,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SubscriptionCardProps {
  isPro: boolean;
  totalItems: number;
  totalCollections: number;
  maxItems?: number;
  maxCollections?: number;
}

type BillingInterval = "monthly" | "yearly";

export function SubscriptionCard({
  isPro,
  totalItems,
  totalCollections,
  maxItems = 50,
  maxCollections = 3,
}: SubscriptionCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [isLoading, setIsLoading] = useState(false);
  const handledCheckoutRef = useRef<string | null>(null);

  useEffect(() => {
    const checkoutStatus = searchParams.get("checkout");
    if (!checkoutStatus || handledCheckoutRef.current === checkoutStatus) {
      return;
    }
    handledCheckoutRef.current = checkoutStatus;

    if (checkoutStatus === "success") {
      toast.success("Welcome to DevStash Pro! Your subscription is active.");
      router.replace("/settings", { scroll: false });
      router.refresh();
    } else if (checkoutStatus === "canceled") {
      toast.info("Checkout was canceled. No charges were made.");
      router.replace("/settings", { scroll: false });
    }
  }, [searchParams, router]);

  async function handleCheckout() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval }),
      });

      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.url) {
        toast.error(data?.error ?? "Failed to start checkout.");
        setIsLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  async function handleManageBilling() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
      });

      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.url) {
        toast.error(data?.error ?? "Failed to open billing portal.");
        setIsLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  const itemPercent = Math.min(100, Math.round((totalItems / maxItems) * 100));
  const collectionPercent = Math.min(
    100,
    Math.round((totalCollections / maxCollections) * 100),
  );

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="p-5 pb-3 border-b border-border/50 flex flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Crown
              className={cn(
                "h-4 w-4 shrink-0",
                isPro ? "text-amber-400" : "text-muted-foreground",
              )}
            />
            <CardTitle className="text-base font-semibold">
              Subscription &amp; Billing
            </CardTitle>
          </div>
          <CardDescription className="text-xs mt-1">
            {isPro
              ? "You are on the DevStash Pro plan with unlimited access."
              : "Manage your plan and usage limits."}
          </CardDescription>
        </div>

        <Badge
          variant={isPro ? "default" : "secondary"}
          className={cn(
            "text-[11px] font-semibold uppercase tracking-wider shrink-0",
            isPro &&
              "bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/15",
          )}
        >
          {isPro ? "Pro" : "Free"}
        </Badge>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {isPro ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border border-border/60 bg-muted/15">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                <span>DevStash Pro Active</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>Unlimited items and collections</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>File &amp; image uploads enabled</span>
                </li>
              </ul>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleManageBilling}
              disabled={isLoading}
              className="shrink-0 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4 mr-2" />
              )}
              Manage Billing
              <ExternalLink className="h-3.5 w-3.5 ml-1.5 opacity-70" />
            </Button>
          </div>
        ) : (
          <>
            {/* Usage Progress */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg border border-border/60 bg-muted/15 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">Items</span>
                  <span className="text-muted-foreground tabular-nums">
                    {totalItems} / {maxItems}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      totalItems >= maxItems ? "bg-destructive" : "bg-primary",
                    )}
                    style={{ width: `${itemPercent}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-lg border border-border/60 bg-muted/15 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    Collections
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {totalCollections} / {maxCollections}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      totalCollections >= maxCollections
                        ? "bg-destructive"
                        : "bg-primary",
                    )}
                    style={{ width: `${collectionPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Upgrade Box */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg border border-border/60 bg-muted/15">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Upgrade to DevStash Pro</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Unlock unlimited items, unlimited collections, and file &amp;
                  image uploads.
                </p>

                {/* Monthly / Yearly Toggle */}
                <div
                  role="radiogroup"
                  aria-label="Billing interval"
                  className="inline-flex items-center rounded-lg border border-border/70 bg-background/60 p-1 gap-1"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={interval === "monthly"}
                    onClick={() => setInterval("monthly")}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                      interval === "monthly"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Monthly ($8/mo)
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={interval === "yearly"}
                    onClick={() => setInterval("yearly")}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5",
                      interval === "yearly"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span>Yearly ($72/yr)</span>
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded font-semibold",
                        interval === "yearly"
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-emerald-500/15 text-emerald-400",
                      )}
                    >
                      Save 25%
                    </span>
                  </button>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleCheckout}
                disabled={isLoading}
                className="shrink-0 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Crown className="h-4 w-4 mr-2" />
                )}
                Upgrade to Pro
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
