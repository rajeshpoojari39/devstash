"use client";

import { Badge } from "@/components/ui/badge";
import type { BillingInterval } from "@/hooks/use-stripe-checkout";
import { cn } from "@/lib/utils";

interface BillingIntervalToggleProps {
  value: BillingInterval;
  onChange: (value: BillingInterval) => void;
  disabled?: boolean;
  variant?: "inline" | "grid" | "pill";
}

/**
 * Shared Monthly / Yearly billing interval radiogroup with Save 25% badge.
 */
export function BillingIntervalToggle({
  value,
  onChange,
  disabled = false,
  variant = "inline",
}: BillingIntervalToggleProps) {
  const isYearly = value === "yearly";

  if (variant === "pill") {
    return (
      <div
        role="radiogroup"
        aria-label="Billing interval"
        className="inline-flex max-w-full flex-nowrap items-center justify-center gap-1 rounded-full border border-border/80 bg-card p-1"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!isYearly}
          onClick={() => onChange("monthly")}
          disabled={disabled}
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
          onClick={() => onChange("yearly")}
          disabled={disabled}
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
    );
  }

  if (variant === "grid") {
    return (
      <div
        role="radiogroup"
        aria-label="Billing interval"
        className="grid grid-cols-2 rounded-lg border border-border/70 bg-background/60 p-1 gap-1"
      >
        <button
          type="button"
          role="radio"
          aria-checked={!isYearly}
          onClick={() => onChange("monthly")}
          disabled={disabled}
          className={cn(
            "px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer",
            !isYearly
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Monthly
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={isYearly}
          onClick={() => onChange("yearly")}
          disabled={disabled}
          className={cn(
            "px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5",
            isYearly
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span>Yearly</span>
          <span
            className={cn(
              "text-[10px] px-1.5 py-0.5 rounded font-semibold",
              isYearly
                ? "bg-primary-foreground/20 text-primary-foreground"
                : "bg-emerald-500/15 text-emerald-400",
            )}
          >
            -25%
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Billing interval"
      className="inline-flex items-center rounded-lg border border-border/70 bg-background/60 p-1 gap-1"
    >
      <button
        type="button"
        role="radio"
        aria-checked={!isYearly}
        onClick={() => onChange("monthly")}
        disabled={disabled}
        className={cn(
          "px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
          !isYearly
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        Monthly ($8/mo)
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isYearly}
        onClick={() => onChange("yearly")}
        disabled={disabled}
        className={cn(
          "px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5",
          isYearly
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <span>Yearly ($72/yr)</span>
        <span
          className={cn(
            "text-[10px] px-1.5 py-0.5 rounded font-semibold",
            isYearly
              ? "bg-primary-foreground/20 text-primary-foreground"
              : "bg-emerald-500/15 text-emerald-400",
          )}
        >
          Save 25%
        </span>
      </button>
    </div>
  );
}
