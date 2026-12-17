"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppWindow, Bookmark, FileText, Terminal } from "lucide-react";

interface ChaosToolItem {
  id: string;
  label: string;
  title: string;
  accent: string;
  icon: ReactNode;
}

const CHAOS_ITEMS: ChaosToolItem[] = [
  {
    id: "notion",
    label: "Notion",
    title: "Notion",
    accent: "#e2e8f0",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
        aria-hidden="true"
      >
        <path d="M4 5.5L15.5 4l4.5 2v13l-11.5 1.5L4 18.5V5.5z" />
        <path d="M9 9v7l5-6.5V16" />
      </svg>
    ),
  },
  {
    id: "github",
    label: "GitHub",
    title: "GitHub",
    accent: "#f8fafc",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
        aria-hidden="true"
      >
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    ),
  },
  {
    id: "slack",
    label: "Slack",
    title: "Slack",
    accent: "#ec4899",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
        aria-hidden="true"
      >
        <rect x="13" y="2" width="3" height="8" rx="1.5" />
        <path d="M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5" />
        <rect x="8" y="14" width="3" height="8" rx="1.5" />
        <path d="M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5" />
        <rect x="14" y="13" width="8" height="3" rx="1.5" />
        <path d="M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5" />
        <rect x="2" y="8" width="8" height="3" rx="1.5" />
        <path d="M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5" />
      </svg>
    ),
  },
  {
    id: "vscode",
    label: "VS Code",
    title: "VS Code",
    accent: "#3b82f6",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[22px]"
        aria-hidden="true"
      >
        <path d="M16.5 3.5L21 5.7v12.6l-4.5 2.2L6.8 11.2 4 13.4 2.5 12l4-3.2L16.5 3.5z" />
        <path d="M16.5 3.5v17" />
        <path d="M6.8 12.8L4 10.6 2.5 12" />
      </svg>
    ),
  },
  {
    id: "tabs",
    label: "47 Tabs",
    title: "Browser Tabs",
    accent: "#6366f1",
    icon: <AppWindow className="size-[22px]" aria-hidden="true" />,
  },
  {
    id: "terminal",
    label: "Terminal",
    title: "Terminal",
    accent: "#06b6d4",
    icon: <Terminal className="size-[22px]" aria-hidden="true" />,
  },
  {
    id: "notes",
    label: "notes.txt",
    title: "Text File",
    accent: "#64748b",
    icon: <FileText className="size-[22px]" aria-hidden="true" />,
  },
  {
    id: "bookmarks",
    label: "Bookmarks",
    title: "Bookmarks",
    accent: "#f59e0b",
    icon: <Bookmark className="size-[22px]" aria-hidden="true" />,
  },
];

interface PhysicsNode {
  el: HTMLDivElement;
  width: number;
  height: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  pulsePhase: number;
  pulseSpeed: number;
}

/**
 * Interactive "Your knowledge today..." arena with 8 floating tool icons,
 * requestAnimationFrame physics loop, pointer repulsion, ResizeObserver,
 * reduced-motion support, and Pause/Play control.
 */
export function ChaosArena() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isPausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      isPausedRef.current = true;
      window.requestAnimationFrame(() => setIsPaused(true));
    }

    let arenaWidth = arena.clientWidth;
    let arenaHeight = arena.clientHeight;
    const pointer = { x: -9999, y: -9999, active: false };
    let rafId: number | null = null;

    const nodes: PhysicsNode[] = iconRefs.current
      .filter((el): el is HTMLDivElement => el !== null)
      .map((el, index) => {
        const width = el.offsetWidth || 66;
        const height = el.offsetHeight || 62;
        const cols = 4;
        const col = index % cols;
        const row = Math.floor(index / cols);

        const cellW = Math.max(width + 12, (arenaWidth - 24) / cols);
        const cellH = Math.max(height + 12, (arenaHeight - 24) / 2);

        const x = Math.min(
          Math.max(12, 12 + col * cellW + (Math.random() * 18 - 9)),
          Math.max(12, arenaWidth - width - 12)
        );
        const y = Math.min(
          Math.max(12, 24 + row * cellH + (Math.random() * 18 - 9)),
          Math.max(12, arenaHeight - height - 12)
        );

        const speed = 0.45 + Math.random() * 0.45;
        const angle = Math.random() * Math.PI * 2;

        return {
          el,
          width,
          height,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rot: (Math.random() - 0.5) * 14,
          vRot: (Math.random() - 0.5) * 0.14,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.015,
        };
      });

    function separateNodes(passes = 1) {
      const padding = 8;
      for (let pass = 0; pass < passes; pass++) {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i];
            const b = nodes[j];
            const cxA = a.x + a.width / 2;
            const cyA = a.y + a.height / 2;
            const cxB = b.x + b.width / 2;
            const cyB = b.y + b.height / 2;
            const dx = cxB - cxA;
            const dy = cyB - cyA;
            const overlapX = (a.width + b.width) / 2 + padding - Math.abs(dx);
            const overlapY = (a.height + b.height) / 2 + padding - Math.abs(dy);

            if (overlapX > 0 && overlapY > 0) {
              if (overlapX < overlapY) {
                const sign = dx >= 0 ? 1 : -1;
                const shift = overlapX / 2;
                a.x -= sign * shift;
                b.x += sign * shift;
                if (passes === 1) {
                  const avgVx = (a.vx + b.vx) / 2;
                  a.vx = avgVx - sign * Math.max(0.25, Math.abs(a.vx - avgVx));
                  b.vx = avgVx + sign * Math.max(0.25, Math.abs(b.vx - avgVx));
                }
              } else {
                const sign = dy >= 0 ? 1 : -1;
                const shift = overlapY / 2;
                a.y -= sign * shift;
                b.y += sign * shift;
                if (passes === 1) {
                  const avgVy = (a.vy + b.vy) / 2;
                  a.vy = avgVy - sign * Math.max(0.25, Math.abs(a.vy - avgVy));
                  b.vy = avgVy + sign * Math.max(0.25, Math.abs(b.vy - avgVy));
                }
              }

              a.x = Math.min(Math.max(0, a.x), Math.max(0, arenaWidth - a.width));
              a.y = Math.min(Math.max(0, a.y), Math.max(0, arenaHeight - a.height));
              b.x = Math.min(Math.max(0, b.x), Math.max(0, arenaWidth - b.width));
              b.y = Math.min(Math.max(0, b.y), Math.max(0, arenaHeight - b.height));
            }
          }
        }
      }
    }

    function renderNode(node: PhysicsNode, scale = 1) {
      node.el.style.transform = `translate3d(${node.x.toFixed(1)}px, ${node.y.toFixed(
        1
      )}px, 0) rotate(${node.rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }

    separateNodes(4);
    nodes.forEach((node) => renderNode(node, 1));

    function step() {
      if (isPausedRef.current) return;

      for (const node of nodes) {
        if (pointer.active) {
          const cx = node.x + node.width / 2;
          const cy = node.y + node.height / 2;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const repelRadius = 110;

          if (dist > 0 && dist < repelRadius) {
            const force = ((repelRadius - dist) / repelRadius) * 0.18;
            node.vx += (dx / dist) * force;
            node.vy += (dy / dist) * force;
          }
        }

        const speed = Math.hypot(node.vx, node.vy);
        const maxSpeed = 1.65;
        if (speed > maxSpeed) {
          node.vx = (node.vx / speed) * maxSpeed;
          node.vy = (node.vy / speed) * maxSpeed;
        } else if (speed > 0.85) {
          node.vx *= 0.97;
          node.vy *= 0.97;
        }

        node.x += node.vx;
        node.y += node.vy;

        const maxX = Math.max(0, arenaWidth - node.width);
        const maxY = Math.max(0, arenaHeight - node.height);

        if (node.x <= 0) {
          node.x = 0;
          node.vx = Math.abs(node.vx);
        } else if (node.x >= maxX) {
          node.x = maxX;
          node.vx = -Math.abs(node.vx);
        }

        if (node.y <= 0) {
          node.y = 0;
          node.vy = Math.abs(node.vy);
        } else if (node.y >= maxY) {
          node.y = maxY;
          node.vy = -Math.abs(node.vy);
        }

        node.rot += node.vRot;
        if (node.rot > 12 || node.rot < -12) {
          node.vRot *= -1;
        }

        node.pulsePhase += node.pulseSpeed;
      }

      separateNodes(1);

      for (const node of nodes) {
        const scale = 1 + Math.sin(node.pulsePhase) * 0.045;
        renderNode(node, scale);
      }

      rafId = window.requestAnimationFrame(step);
    }

    const handlePointerMove = (e: PointerEvent) => {
      const rect = arena.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    arena.addEventListener("pointermove", handlePointerMove);
    arena.addEventListener("pointerleave", handlePointerLeave);

    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(() => {
        arenaWidth = arena.clientWidth;
        arenaHeight = arena.clientHeight;
        nodes.forEach((node) => {
          node.x = Math.min(node.x, Math.max(0, arenaWidth - node.width));
          node.y = Math.min(node.y, Math.max(0, arenaHeight - node.height));
        });
        separateNodes(4);
        nodes.forEach((node) => renderNode(node, 1));
      });
      ro.observe(arena);
    }

    if (!isPausedRef.current) {
      rafId = window.requestAnimationFrame(step);
    }

    const handleToggleEvent = () => {
      if (!isPausedRef.current) {
        rafId = window.requestAnimationFrame(step);
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    arena.addEventListener("chaos-toggle", handleToggleEvent);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      arena.removeEventListener("pointermove", handlePointerMove);
      arena.removeEventListener("pointerleave", handlePointerLeave);
      arena.removeEventListener("chaos-toggle", handleToggleEvent);
      ro?.disconnect();
    };
  }, []);

  const handleTogglePause = () => {
    const nextPaused = !isPausedRef.current;
    isPausedRef.current = nextPaused;
    setIsPaused(nextPaused);
    arenaRef.current?.dispatchEvent(new CustomEvent("chaos-toggle"));
  };

  return (
    <div className="min-w-0 rounded-[1.25rem] border border-border/80 bg-[#111116] p-4 shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[0.85rem] font-semibold text-muted-foreground">
          Your knowledge today...
        </span>
        <button
          type="button"
          onClick={handleTogglePause}
          aria-label={
            isPaused
              ? "Play floating icons animation"
              : "Pause floating icons animation"
          }
          className="min-h-11 min-w-11 cursor-pointer rounded-full border border-border/80 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
        >
          {isPaused ? "Play" : "Pause"}
        </button>
      </div>

      <div
        ref={arenaRef}
        className="relative h-[300px] overflow-hidden rounded-2xl border border-dashed border-white/10 bg-[#0c0c10]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 30%, rgba(236, 72, 153, 0.07), transparent 55%), radial-gradient(circle at 75% 75%, rgba(59, 130, 246, 0.07), transparent 55%)",
        }}
      >
        {CHAOS_ITEMS.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              iconRefs.current[idx] = el;
            }}
            title={item.title}
            style={{ color: item.accent }}
            className="absolute top-0 left-0 flex h-[62px] w-[66px] flex-col items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-[#181820]/92 shadow-[0_8px_20px_rgba(0,0,0,0.35)] select-none will-change-transform"
          >
            {item.icon}
            <span className="text-[0.65rem] font-medium text-muted-foreground">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
