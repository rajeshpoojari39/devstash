"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { FREE_PLAN_FEATURES, PRO_PLAN_FEATURES } from "./homepage-data";
import { CheckListItem, SectionHeader } from "./homepage-shared";
import { ScrollReveal } from "./scroll-reveal";

interface PricingSectionProps {
  isAuthenticated: boolean;
}

/**
 * Interactive pricing section with Monthly / Yearly billing toggle,
 * Free & Pro ShadCN Cards, and auth-aware CTA destinations.
 */
export function PricingSection({ isAuthenticated }: PricingSectionProps) {
  const [isYearly, setIsYearly] = useState(false);

  const freeHref = isAuthenticated ? "/dashboard" : "/register";
  const proHref = isAuthenticated ? "/settings" : "/register?plan=pro";

  return (
    <section id="pricing" className="py-22" aria-labelledby="pricing-heading">
      <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))]">
        <ScrollReveal>
          <SectionHeader
            eyebrow="Simple Pricing"
            headingId="pricing-heading"
            title="Start Free, Upgrade When You Scale"
            subtitle="Everything you need to organize your personal stash for free, or unlock unlimited storage and AI superpowers."
            className="mb-10"
          />

          <div className="mb-13 flex justify-center">
            <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-3.5 rounded-full border border-border/80 bg-card px-4 py-2">
              <span
                className={cn(
                  "text-sm font-semibold transition-colors",
                  !isYearly ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Monthly
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={isYearly}
                aria-label="Toggle yearly billing"
                onClick={() => setIsYearly((prev) => !prev)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-indigo-500",
                  isYearly ? "bg-indigo-500" : "bg-white/15"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-4.5 rounded-full bg-white transition-transform",
                    isYearly ? "translate-x-5.5" : "translate-x-0.75"
                  )}
                />
              </button>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors",
                  isYearly ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Yearly
                <Badge
                  variant="secondary"
                  className="bg-emerald-500/15 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-400"
                >
                  Save 25%
                </Badge>
              </span>
            </div>
          </div>
        </ScrollReveal>

        <div className="mx-auto grid max-w-[860px] grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Free Plan */}
          <ScrollReveal className="flex">
            <Card className="flex w-full flex-col justify-between rounded-[1.25rem] border border-border/80 bg-card p-8 ring-0">
              <CardHeader className="p-0">
                <h3 className="text-[1.3rem] font-bold text-foreground">Free</h3>
                <p className="text-sm text-muted-foreground">
                  For solo developers getting organized.
                </p>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-foreground">
                    $0
                  </span>
                  <span className="text-[0.95rem] text-muted-foreground">/ forever</span>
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
                  href={freeHref}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 w-full border-white/15 bg-white/[0.03] font-semibold text-foreground hover:border-white/25 hover:bg-white/[0.08]"
                  )}
                >
                  Get Started Free
                </Link>
              </CardContent>
            </Card>
          </ScrollReveal>

          {/* Pro Plan */}
          <ScrollReveal className="flex">
            <Card
              className="relative flex w-full flex-col justify-between overflow-visible rounded-[1.25rem] border border-indigo-500/55 p-8 shadow-[0_20px_50px_rgba(99,102,241,0.15)] ring-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(99, 102, 241, 0.1), var(--card) 45%)",
              }}
            >
              <Badge className="absolute -top-3 right-6 h-auto rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 px-3 py-1 text-[0.74rem] font-bold text-white">
                Most Popular
              </Badge>

              <CardHeader className="p-0">
                <h3 className="text-[1.3rem] font-bold text-foreground">Pro</h3>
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

                <Link
                  href={proHref}
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-10 w-full bg-gradient-to-br from-indigo-500 to-indigo-600 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-400 hover:to-indigo-500"
                  )}
                >
                  Upgrade to Pro
                </Link>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
