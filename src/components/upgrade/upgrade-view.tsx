"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Crown, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  FREE_PLAN_FEATURES,
  PRO_PLAN_FEATURES,
} from "@/components/homepage/homepage-data";
import { CheckListItem } from "@/components/homepage/homepage-shared";
import { cn } from "@/lib/utils";

type BillingInterval = "monthly" | "yearly";

interface UpgradeViewProps {
  isPro: boolean;
}

/**
 * Interactive upgrade view displaying Free vs. Pro features,
 * Monthly ($8) / Yearly ($72) billing selection, and Stripe checkout trigger.
 */
export function UpgradeView({ isPro }: UpgradeViewProps) {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [isLoading, setIsLoading] = useState(false);

  const isYearly = interval === "yearly";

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

  return (
    <div className="w-full space-y-8 pb-10">
      {/* Header */}
      <div className="text-center space-y-2.5">
        <span className="inline-block text-xs font-bold tracking-[0.08em] text-indigo-400 uppercase">
          Simple Pricing
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          {isPro ? "You're on DevStash Pro" : "Upgrade to DevStash Pro"}
        </h1>
        <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-foreground">
          {isPro
            ? "You have unlimited access to items, collections, file uploads, and AI superpowers."
            : "Unlock unlimited items, collections, Cloudflare R2 file uploads, and AI superpowers."}
        </p>
      </div>

      {/* Billing Interval Selector */}
      <div className="flex justify-center">
        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="inline-flex max-w-full flex-nowrap items-center justify-center gap-1 rounded-full border border-border/80 bg-card p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!isYearly}
            onClick={() => setInterval("monthly")}
            disabled={isLoading}
            className={cn(
              "cursor-pointer whitespace-nowrap rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors",
              !isYearly
                ? "bg-indigo-500 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Monthly · $8/mo
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={isYearly}
            onClick={() => setInterval("yearly")}
            disabled={isLoading}
            className={cn(
              "inline-flex cursor-pointer whitespace-nowrap items-center gap-1.5 rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors",
              isYearly
                ? "bg-indigo-500 text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Yearly · $72/yr
            <Badge
              variant="secondary"
              className={cn(
                "px-1.5 sm:px-2 py-0.5 text-[0.65rem] sm:text-[0.7rem] font-semibold",
                isYearly
                  ? "bg-white/20 text-white"
                  : "bg-emerald-500/15 text-emerald-400",
              )}
            >
              Save 25%
            </Badge>
          </button>
        </div>
      </div>

      {/* Plan Comparison Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Free Plan */}
        <Card className="flex w-full flex-col justify-between rounded-[1.25rem] border border-border/80 bg-card p-7 ring-0">
          <CardHeader className="p-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[1.3rem] font-bold text-foreground">Free</h2>
              {!isPro && (
                <Badge variant="secondary" className="text-xs font-medium">
                  Current Plan
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              For solo developers getting organized.
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-foreground">
                $0
              </span>
              <span className="text-[0.95rem] text-muted-foreground">
                / forever
              </span>
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col p-0 pt-7">
            <ul className="mb-8 grid flex-1 gap-3 text-[0.925rem]">
              {FREE_PLAN_FEATURES.map((feature) => (
                <CheckListItem key={feature} className="items-center">
                  {feature}
                </CheckListItem>
              ))}
            </ul>

            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 w-full border-white/15 bg-white/[0.03] font-semibold text-foreground hover:border-white/25 hover:bg-white/[0.08]",
              )}
            >
              {isPro ? "Back to Dashboard" : "Continue with Free"}
            </Link>
          </CardContent>
        </Card>

        {/* Pro Plan */}
        <Card
          className="relative flex w-full flex-col justify-between overflow-visible rounded-[1.25rem] border border-indigo-500/55 p-7 shadow-[0_20px_50px_rgba(99,102,241,0.15)] ring-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(99, 102, 241, 0.1), var(--card) 45%)",
          }}
        >
          <Badge className="absolute -top-3 right-6 h-auto rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 px-3 py-1 text-[0.74rem] font-bold text-white">
            {isPro ? "Active Plan" : "Most Popular"}
          </Badge>

          <CardHeader className="p-0">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-400 shrink-0" />
              <h2 className="text-[1.3rem] font-bold text-foreground">Pro</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Unlimited knowledge &amp; AI superpowers.
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-foreground">
                {isYearly ? "$72" : "$8"}
              </span>
              <span className="text-[0.95rem] text-muted-foreground">
                {isYearly ? "/ year" : "/ month"}
              </span>
            </div>
            <p className="mt-1 text-xs text-indigo-300">
              {isYearly
                ? "$6/mo billed yearly · Save $24"
                : "Billed monthly · Cancel anytime"}
            </p>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col p-0 pt-7">
            <ul className="mb-8 grid flex-1 gap-3 text-[0.925rem]">
              {PRO_PLAN_FEATURES.map((item) => (
                <CheckListItem key={item.text} className="items-center">
                  {item.boldPrefix ? (
                    <>
                      <strong className="font-semibold text-foreground">
                        {item.boldPrefix}
                      </strong>{" "}
                      {item.text}
                    </>
                  ) : (
                    item.text
                  )}
                </CheckListItem>
              ))}
            </ul>

            {isPro ? (
              <Link
                href="/settings"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 w-full bg-indigo-500 font-semibold text-white hover:bg-indigo-600",
                )}
              >
                Manage Subscription in Settings
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            ) : (
              <Button
                type="button"
                onClick={handleCheckout}
                disabled={isLoading}
                className="h-10 w-full cursor-pointer bg-gradient-to-r from-indigo-500 to-purple-600 font-semibold text-white hover:from-indigo-600 hover:to-purple-700"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isLoading
                  ? "Redirecting to Checkout..."
                  : `Upgrade to Pro (${isYearly ? "$72/yr" : "$8/mo"})`}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
