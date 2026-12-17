import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChaosArena } from "./chaos-arena";
import { DashboardPreview } from "./dashboard-preview";
import { ScrollReveal } from "./scroll-reveal";

interface HeroSectionProps {
  isAuthenticated: boolean;
}

/**
 * Hero section featuring the gradient headline, auth-aware CTAs,
 * and the 3-part Chaos-to-Order visual comparison.
 */
export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  const primaryHref = isAuthenticated ? "/dashboard" : "/register";

  return (
    <section
      className="relative overflow-hidden pt-[calc(4.25rem+4rem)] pb-20"
      aria-labelledby="hero-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[440px] w-[min(900px,100%)] -translate-x-1/2"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(99, 102, 241, 0.24), rgba(59, 130, 246, 0.08) 45%, transparent 72%)",
        }}
      />

      <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))]">
        <ScrollReveal>
          <div className="mx-auto mb-14 max-w-[760px] text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-3.5 py-1.5 text-[0.82rem] font-medium text-indigo-200">
              <span
                aria-hidden="true"
                className="size-1.75 rounded-full bg-emerald-500 shadow-[0_0_8px_#22c55e]"
              />
              <span>Built for modern developers &amp; AI workflows</span>
            </div>

            <h1
              id="hero-heading"
              className="mb-5 text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-foreground"
            >
              Stop Losing Your{" "}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-pink-500 bg-clip-text text-transparent">
                Developer Knowledge
              </span>
            </h1>

            <p className="mx-auto mb-8 max-w-[620px] text-base leading-relaxed text-muted-foreground sm:text-[1.1rem]">
              Your code snippets, AI prompts, terminal commands, notes, files,
              images, and links are scattered across a dozen tabs and tools. Bring
              them all into one fast, searchable hub.
            </p>

            <div className="flex flex-wrap justify-center gap-3.5">
              <Link
                href={primaryHref}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 px-6 text-[0.975rem] font-semibold text-white shadow-lg shadow-indigo-500/30 hover:from-indigo-400 hover:to-indigo-500"
                )}
              >
                Get Started Free
              </Link>
              <a
                href="#features"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-white/15 bg-white/[0.03] px-6 text-[0.975rem] font-semibold text-foreground hover:border-white/25 hover:bg-white/[0.08]"
                )}
              >
                Explore Features
              </a>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div
            className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[1fr_auto_1.25fr]"
            aria-label="Visual comparison showing scattered tools transforming into an organized DevStash dashboard"
          >
            <ChaosArena />

            <div className="flex items-center justify-center" aria-hidden="true">
              <div className="flex size-12 items-center justify-center rounded-full border border-indigo-500/45 bg-indigo-500/15 text-indigo-300 motion-safe:animate-[arrow-pulse_2.2s_ease-in-out_infinite]">
                <ArrowRight className="size-5.5 rotate-90 transition-transform lg:rotate-0" />
              </div>
            </div>

            <DashboardPreview />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
