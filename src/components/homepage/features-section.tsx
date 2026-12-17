import type { ReactNode } from "react";
import {
  Code2,
  FileText,
  Folder,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { FEATURE_CARDS, type FeatureIconKey } from "./homepage-data";
import { SectionHeader } from "./homepage-shared";
import { ScrollReveal } from "./scroll-reveal";

const FEATURE_ICONS: Record<FeatureIconKey, ReactNode> = {
  code: <Code2 className="size-5" aria-hidden="true" />,
  sparkles: <Sparkles className="size-5" aria-hidden="true" />,
  search: <Search className="size-5" aria-hidden="true" />,
  terminal: <Terminal className="size-5" aria-hidden="true" />,
  fileText: <FileText className="size-5" aria-hidden="true" />,
  folder: <Folder className="size-5" aria-hidden="true" />,
};

/**
 * 6-card features grid showcasing DevStash's supported item types & workflows.
 */
export function FeaturesSection() {
  return (
    <section id="features" className="py-22" aria-labelledby="features-heading">
      <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))]">
        <ScrollReveal>
          <SectionHeader
            eyebrow="Everything in One Place"
            headingId="features-heading"
            title="Built for Every Artifact You Ship"
            subtitle="Color-coded item types, instant keyboard-first search, and flexible collections keep your daily engineering workflow effortless."
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((feature) => (
            <ScrollReveal key={feature.title} className="flex">
              <Card
                className="flex w-full flex-col gap-0 rounded-2xl border border-border/80 border-t-[3px] bg-card p-6 ring-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-[#1c1c26]"
                style={{ borderTopColor: feature.colorVar }}
              >
                <div
                  className="mb-4 flex size-10 items-center justify-center rounded-lg"
                  style={{
                    color: feature.colorVar,
                    backgroundColor: `color-mix(in srgb, ${feature.colorVar} 14%, transparent)`,
                  }}
                >
                  {FEATURE_ICONS[feature.icon]}
                </div>
                <h3 className="mb-2 text-[1.1rem] font-bold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-[0.925rem] leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
