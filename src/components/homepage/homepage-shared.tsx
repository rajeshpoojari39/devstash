import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  headingId: string;
  className?: string;
}

/**
 * Shared centered section header with eyebrow label, title, and subtitle.
 */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  headingId,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("mx-auto mb-13 max-w-[650px] text-center", className)}>
      <span className="mb-2.5 inline-block text-xs font-bold tracking-[0.08em] text-indigo-400 uppercase">
        {eyebrow}
      </span>
      <h2
        id={headingId}
        className="mb-3.5 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground"
      >
        {title}
      </h2>
      <p className="text-base text-muted-foreground sm:text-[1.02rem]">{subtitle}</p>
    </div>
  );
}

interface CheckListItemProps {
  children: ReactNode;
  className?: string;
}

/**
 * Shared checklist item with a green circular check icon.
 */
export function CheckListItem({ children, className }: CheckListItemProps) {
  return (
    <li className={cn("flex items-start gap-3 text-muted-foreground", className)}>
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-[1.35rem] shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400"
      >
        <Check className="size-3.5 stroke-[2.5]" />
      </span>
      <span>{children}</span>
    </li>
  );
}

/**
 * Decorative macOS window traffic-light dots.
 */
export function WindowDots() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-hidden="true">
      <span className="size-2.25 rounded-full bg-red-500" />
      <span className="size-2.25 rounded-full bg-amber-500" />
      <span className="size-2.25 rounded-full bg-emerald-500" />
    </span>
  );
}
