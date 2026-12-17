import { PREVIEW_MINI_CARDS, PREVIEW_SIDEBAR_TYPES } from "./homepage-data";
import { WindowDots } from "./homepage-shared";

/**
 * "...with DevStash" miniature dashboard mockup showing sidebar type counts
 * and 6 color-coded item cards.
 */
export function DashboardPreview() {
  return (
    <div className="min-w-0 rounded-[1.25rem] border border-border/80 bg-[#111116] p-4 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[0.85rem] font-semibold text-indigo-300">
          ...with DevStash
        </span>
        <WindowDots />
      </div>

      <div className="grid grid-cols-1 gap-3 overflow-hidden rounded-2xl border border-border/80 bg-[#0c0c10] p-3 sm:h-[300px] sm:grid-cols-[145px_1fr]">
        <aside
          aria-label="Mockup sidebar"
          className="flex flex-col gap-2.5 border-b border-border/80 pb-2.5 sm:border-r sm:border-b-0 sm:pr-2.5 sm:pb-0"
        >
          <div className="rounded-md border border-border/80 bg-white/[0.04] px-2 py-1.5 text-[0.7rem] text-muted-foreground">
            ⌘K Search...
          </div>

          <div className="grid grid-cols-2 gap-1 sm:grid-cols-1 sm:gap-0.5">
            <span className="col-span-full mb-0.5 text-[0.65rem] tracking-[0.06em] text-muted-foreground uppercase">
              Types
            </span>
            {PREVIEW_SIDEBAR_TYPES.map((item) => (
              <div
                key={item.label}
                className={
                  item.active
                    ? "flex items-center gap-1.5 rounded bg-white/[0.07] px-1.5 py-1 text-[0.74rem] font-semibold text-foreground"
                    : "flex items-center gap-1.5 rounded px-1.5 py-1 text-[0.74rem] text-muted-foreground"
                }
              >
                <span
                  aria-hidden="true"
                  className="size-1.75 shrink-0 rounded-full"
                  style={{ backgroundColor: item.colorVar }}
                />
                <span className="truncate">{item.label}</span>
                <span className="ml-auto text-[0.65rem] text-muted-foreground">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </aside>

        <div className="min-w-0 overflow-hidden">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PREVIEW_MINI_CARDS.map((card) => (
              <article
                key={card.title}
                className="flex min-w-0 flex-col gap-1 rounded-lg border border-border/80 border-t-[3px] bg-card px-2.5 py-2"
                style={{ borderTopColor: card.colorVar }}
              >
                <span
                  className="self-start text-[0.62rem] font-semibold tracking-[0.04em] uppercase"
                  style={{ color: card.colorVar }}
                >
                  {card.badge}
                </span>
                <h3 className="truncate text-[0.78rem] font-semibold text-foreground">
                  {card.title}
                </h3>
                {card.isCode ? (
                  <code className="truncate font-mono text-[0.68rem] text-slate-300">
                    {card.preview}
                  </code>
                ) : (
                  <p className="truncate text-[0.68rem] text-muted-foreground">
                    {card.preview}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
