import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AI_CHECKLIST_ITEMS, AI_DEMO_TAGS } from "./homepage-data";
import { CheckListItem, WindowDots } from "./homepage-shared";
import { ScrollReveal } from "./scroll-reveal";

/**
 * Two-column Pro Feature AI section with capability checklist and
 * rate-limit.ts code snippet + AI Generated Tags preview.
 */
export function AiSection() {
  return (
    <section
      id="ai"
      className="overflow-x-hidden border-y border-border/80 py-22"
      style={{
        background:
          "linear-gradient(180deg, rgba(255, 255, 255, 0.015), rgba(99, 102, 241, 0.03), rgba(255, 255, 255, 0.015))",
      }}
      aria-labelledby="ai-heading"
    >
      <div className="mx-auto grid w-[min(1160px,calc(100%-2.5rem))] grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ScrollReveal className="min-w-0">
          <Badge className="mb-3.5 h-auto rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-bold tracking-[0.06em] text-amber-400 uppercase">
            Pro Feature
          </Badge>

          <h2
            id="ai-heading"
            className="mb-3.5 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.2] font-extrabold tracking-[-0.025em] text-foreground"
          >
            Zero-Effort Organization with AI
          </h2>

          <p className="text-base text-muted-foreground sm:text-[1.02rem]">
            Paste a snippet or drop a prompt—DevStash AI automatically classifies,
            tags, and summarizes your knowledge so you can get back to shipping.
          </p>

          <ul className="mt-7 grid gap-3.5">
            {AI_CHECKLIST_ITEMS.map((item) => (
              <CheckListItem key={item.highlight}>
                <strong className="font-semibold text-foreground">
                  {item.highlight}
                </strong>{" "}
                {item.description}
              </CheckListItem>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal className="min-w-0">
          <div className="overflow-hidden rounded-[1.25rem] border border-white/15 bg-[#14141a] shadow-[0_24px_55px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between border-b border-border/80 bg-[#1d1d26] px-4 py-3">
              <WindowDots />
              <span className="font-mono text-xs text-muted-foreground">
                rate-limit.ts
              </span>
              <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[0.7rem] font-semibold text-blue-400">
                TypeScript
              </span>
            </div>

            <pre className="w-full max-w-full overflow-x-auto p-4 font-mono text-[0.75rem] leading-[1.65] text-slate-200 sm:p-5 sm:text-[0.8rem]">
              <code>
                <span className="text-purple-400">export async function</span>{" "}
                <span className="text-blue-400">checkRateLimit</span>(ip:{" "}
                <span className="text-cyan-400">string</span>) {"{\n  "}
                <span className="text-purple-400">const</span> key ={" "}
                <span className="text-emerald-400">`ratelimit:</span>
                {"${ip}"}
                <span className="text-emerald-400">`</span>;{"\n  "}
                <span className="text-purple-400">const</span> {"{ success, reset }"} ={" "}
                <span className="text-purple-400">await</span> ratelimit.
                <span className="text-blue-400">limit</span>(key);{"\n  "}
                <span className="text-purple-400">if</span> (!success) {"{\n    "}
                <span className="text-purple-400">return</span> Response.
                <span className="text-blue-400">json</span>(
                {"\n      { error: "}
                <span className="text-emerald-400">
                  &quot;Too many requests&quot;
                </span>
                {" },\n      { status: "}
                <span className="text-amber-400">429</span>
                {" }\n    );"}
                {"\n  }\n  "}
                <span className="text-purple-400">return</span>{" "}
                <span className="text-purple-400">null</span>;{"\n}"}
              </code>
            </pre>

            <div className="flex flex-col gap-2.5 border-t border-indigo-500/25 bg-indigo-500/[0.08] px-5 py-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-200">
                <Sparkles className="size-3.5 text-amber-400" aria-hidden="true" />
                <span>AI Generated Tags</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AI_DEMO_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-indigo-500/35 bg-indigo-500/18 px-2.5 py-0.5 font-mono text-[0.74rem] text-indigo-100"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
