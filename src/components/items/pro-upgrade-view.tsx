"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Crown,
  FolderKanban,
  HardDrive,
  Infinity as InfinityIcon,
  Loader2,
  Lock,
  Settings,
  Sparkles,
  X,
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
import { formatItemTypeTitle } from "@/lib/item-utils";
import { cn } from "@/lib/utils";

interface ProUpgradeViewProps {
  itemTypeName: string;
}

type BillingInterval = "monthly" | "yearly";

const COMPARISON_ROWS = [
  {
    feature: "Items",
    free: "Up to 50 items",
    pro: "Unlimited items",
    icon: InfinityIcon,
  },
  {
    feature: "Collections",
    free: "Up to 3 collections",
    pro: "Unlimited collections",
    icon: FolderKanban,
  },
  {
    feature: "Files & Images",
    free: "Not included",
    pro: "Cloud R2 storage & uploads",
    icon: HardDrive,
  },
];

const PRO_HIGHLIGHTS = [
  "Upload and preview files & images anywhere",
  "Unlimited snippets, prompts, commands, notes, and links",
  "Unlimited collections to organize your knowledge base",
  "Cancel or switch billing intervals anytime",
];

export function ProUpgradeView({ itemTypeName }: ProUpgradeViewProps) {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [isLoading, setIsLoading] = useState(false);

  const categoryTitle = formatItemTypeTitle(itemTypeName);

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
    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      {/* Top navigation & Hero Banner */}
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="rounded-xl border border-border/70 bg-card/85 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30">
              <Lock className="h-5 w-5 text-amber-400" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {categoryTitle} Require DevStash Pro
                </h1>
                <Badge
                  variant="secondary"
                  className="bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-semibold uppercase tracking-wider hover:bg-amber-500/15"
                >
                  <Crown className="h-3 w-3 mr-1" />
                  Pro Feature
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                File and image uploads are available on DevStash Pro. Upgrade to
                unlock cloud storage and remove Free tier limits.
              </p>
            </div>
          </div>

          <Link
            href="/settings"
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-md border border-border/70 bg-background/60 hover:bg-muted/50 text-xs font-medium text-foreground transition-colors shrink-0 self-end lg:self-center"
          >
            <Settings className="h-3.5 w-3.5" />
            Billing Settings
          </Link>
        </div>
      </div>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Free vs Pro Comparison */}
        <Card className="lg:col-span-7 border-border/70 bg-card/85 flex flex-col">
          <CardHeader className="p-5 pb-4 border-b border-border/50">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
              <CardTitle className="text-base font-semibold">
                Why Upgrade to Pro?
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Compare your current Free plan with DevStash Pro.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-5 flex-1 flex flex-col justify-between gap-5">
            <div className="rounded-lg border border-border/60 overflow-hidden">
              <div className="grid grid-cols-12 bg-muted/30 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground border-b border-border/60">
                <div className="col-span-4">Feature</div>
                <div className="col-span-4">Free Plan</div>
                <div className="col-span-4 text-amber-400">Pro Plan</div>
              </div>
              <div className="divide-y divide-border/50">
                {COMPARISON_ROWS.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.feature}
                      className="grid grid-cols-12 items-center px-4 py-3 text-xs sm:text-sm"
                    >
                      <div className="col-span-4 flex items-center gap-2 font-medium text-foreground">
                        <Icon className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
                        <span>{row.feature}</span>
                      </div>
                      <div className="col-span-4 flex items-center gap-1.5 text-muted-foreground">
                        {row.feature === "Files & Images" && (
                          <X className="h-3.5 w-3.5 text-destructive shrink-0" />
                        )}
                        <span>{row.free}</span>
                      </div>
                      <div className="col-span-4 flex items-center gap-1.5 text-foreground font-medium">
                        <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        <span>{row.pro}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-border/60 bg-muted/15 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Everything included in Pro
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
                {PRO_HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Right: Plan Selection & Checkout CTA */}
        <Card className="lg:col-span-5 border-amber-500/30 bg-card/90 flex flex-col justify-between">
          <CardHeader className="p-5 pb-4 border-b border-border/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-400 shrink-0" />
                <CardTitle className="text-base font-semibold">
                  DevStash Pro
                </CardTitle>
              </div>
              {interval === "yearly" && (
                <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold hover:bg-emerald-500/15">
                  Save 25%
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs">
              Choose a billing cycle to unlock {categoryTitle.toLowerCase()} and
              unlimited storage.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-5 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Monthly / Yearly Toggle */}
              <div
                role="radiogroup"
                aria-label="Billing interval"
                className="grid grid-cols-2 rounded-lg border border-border/70 bg-background/60 p-1 gap-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={interval === "monthly"}
                  onClick={() => setInterval("monthly")}
                  className={cn(
                    "px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer",
                    interval === "monthly"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={interval === "yearly"}
                  onClick={() => setInterval("yearly")}
                  className={cn(
                    "px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5",
                    interval === "yearly"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>Yearly</span>
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded font-semibold",
                      interval === "yearly"
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-emerald-500/15 text-emerald-400",
                    )}
                  >
                    -25%
                  </span>
                </button>
              </div>

              {/* Price Display */}
              <div className="rounded-lg border border-border/60 bg-muted/15 p-4 space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {interval === "monthly" ? "$8" : "$72"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {interval === "monthly" ? "/ month" : "/ year"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {interval === "monthly"
                    ? "Billed monthly. Switch to yearly anytime to save 25%."
                    : "Equivalent to $6/month — save $24 per year."}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                size="lg"
                onClick={handleCheckout}
                disabled={isLoading}
                className="w-full cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Crown className="h-4 w-4 mr-2" />
                )}
                Upgrade to Pro
              </Button>
              <p className="text-[11px] text-center text-muted-foreground">
                Secure checkout powered by Stripe. Cancel anytime.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
