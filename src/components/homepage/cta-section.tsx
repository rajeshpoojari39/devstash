import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "./scroll-reveal";

interface CtaSectionProps {
  isAuthenticated: boolean;
}

/**
 * Bottom "Ready to Organize Your Knowledge?" call-to-action card.
 */
export function CtaSection({ isAuthenticated }: CtaSectionProps) {
  const ctaHref = isAuthenticated ? "/dashboard" : "/register";

  return (
    <section id="cta" className="py-22" aria-labelledby="cta-heading">
      <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))]">
        <ScrollReveal>
          <div
            className="rounded-[1.25rem] border border-indigo-500/35 px-8 py-14 text-center"
            style={{
              background:
                "radial-gradient(circle at top, rgba(99, 102, 241, 0.18), var(--card) 70%)",
            }}
          >
            <h2
              id="cta-heading"
              className="mb-3.5 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground"
            >
              Ready to Organize Your Knowledge?
            </h2>
            <p className="mx-auto mb-8 max-w-[540px] text-base text-muted-foreground sm:text-[1.02rem]">
              Join developers replacing messy bookmarks, scattered sticky notes,
              and lost terminal history with DevStash.
            </p>
            <div className="flex justify-center">
              <Link
                href={ctaHref}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 px-6 text-[0.975rem] font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-400 hover:to-indigo-500"
                )}
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
