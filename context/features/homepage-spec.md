# DevStash Homepage Spec

## Overview

Replace the temporary redirect in `src/app/page.tsx` with the DevStash marketing homepage, porting the layout, visual design, and interactive features from `prototypes/homepage/` (`index.html`, `styles.css`, `script.js`) into the Next.js 16 App Router application.

---

## Architecture: Server & Client Components

Keep `src/app/page.tsx` as a **Server Component** and split sections into focused modules under `src/components/homepage/`. Only mark components `"use client"` where browser APIs, state, or event handlers are required.

### Server Components (Static / Presentational)
- `src/app/page.tsx` — Checks auth state via `auth()` from `@/auth` (`isAuthenticated = !!session?.user`) and composes the page sections.
- `HeroSection.tsx` — Hero badge, gradient headline ("Stop Losing Your Developer Knowledge"), subtitle, primary/secondary CTAs, and the 3-part Chaos-to-Order layout (embedding `ChaosArena`, pulsing transform arrow that rotates 90° on mobile, and `DashboardPreview`).
- `DashboardPreview.tsx` — "...with DevStash" miniature dashboard mockup with sidebar type counts and 6 color-coded item cards.
- `FeaturesSection.tsx` — 6-card grid ("Built for Every Artifact You Ship"): Code Snippets, AI Prompts, Instant Search, Commands, Files & Docs, Collections.
- `AiSection.tsx` — Two-column "Pro Feature" section with AI capability checklist on the left and the `rate-limit.ts` code snippet + "AI Generated Tags" preview on the right.
- `CtaSection.tsx` — Bottom "Ready to Organize Your Knowledge?" call-to-action card.
- `HomepageFooter.tsx` — Brand mark, Product/Resources/Legal link columns, and dynamic copyright year.

### Client Components (`"use client"`)
- `HomepageNavbar.tsx` — Fixed top navigation bar:
  - Increases backdrop opacity/blur on scroll (`window.scrollY > 24`).
  - Desktop nav links, auth-aware action buttons, and a mobile drawer using ShadCN `Sheet` that auto-closes when a nav link is clicked.
- `ChaosArena.tsx` — Interactive "Your knowledge today..." container:
  - Renders 8 floating tool icons (`Notion`, `GitHub`, `Slack`, `VS Code`, `47 Tabs`, `Terminal`, `notes.txt`, `Bookmarks`).
  - Runs `requestAnimationFrame` physics loop: wall bouncing, subtle rotation/scale pulsing, and pointer repulsion on hover/move.
  - Uses `ResizeObserver` to keep icons within bounds on resize, respects `prefers-reduced-motion`, and includes a Pause/Play toggle button.
- `PricingSection.tsx` — Interactive Monthly (`$8/month`) vs. Yearly (`$72/year`, `$6/mo billed yearly · Save $24`, "Save 25%" pill) billing toggle with Free (`$0`) and Pro (`Most Popular`) ShadCN `Card`s.
- `ScrollReveal.tsx` — Optional lightweight `IntersectionObserver` wrapper for section fade-in on scroll (respecting `prefers-reduced-motion`).

---

## Styling, ShadCN & DRY Guidelines

- **Tailwind CSS v4 & Project Tokens**: Use Tailwind utilities and existing CSS variables in `src/app/globals.css` (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `--color-snippet`, `--color-prompt`, `--color-command`, `--color-note`, `--color-file`, `--color-image`, `--color-link`) rather than duplicating custom CSS stylesheets.
- **ShadCN UI & Existing Components**:
  - Reuse `DevStashLogo` from `@/components/brand/logo`.
  - Use ShadCN `Button`, `Card`, `Badge`, and `Sheet` from `@/components/ui/`.
  - Use `lucide-react` for standard UI icons (arrows, checkmarks, search, menu, terminal, code, folder, file); keep custom inline SVGs only for brand logos not in `lucide-react` (Notion, GitHub, Slack, VS Code).
- **Clean & DRY Code**:
  - Drive repeated UI blocks (chaos icons, dashboard preview items/cards, feature cards, AI checklist items, pricing feature lists, footer link columns) from typed data arrays/configs instead of repeating JSX.
  - Extract small shared helpers (e.g., `SectionHeader`, `CheckListItem`) where patterns repeat across sections.
  - Do not write unit tests for these UI components (per `GEMINI.md`).

---

## Buttons & Links Mapping

All interactive links and CTAs must point to real application routes or valid section anchors (no dead `#cta` / `#pricing` placeholders on action buttons):

| Location | Element | Destination |
| --- | --- | --- |
| Navbar / Footer | Brand Logo (`DevStash`) | `/` |
| Navbar / Mobile Menu | `Features` | `#features` |
| Navbar / Mobile Menu | `AI` / `AI Features` | `#ai` |
| Navbar / Mobile Menu | `Pricing` | `#pricing` |
| Navbar / Mobile Menu | `Sign In` (signed out) | `/sign-in` |
| Navbar / Mobile Menu | `Get Started` (signed out) | `/register` |
| Navbar / Mobile Menu | `Dashboard` (signed in) | `/dashboard` |
| Hero | `Get Started Free` | `/register` (or `/dashboard` if signed in) |
| Hero | `Explore Features` | `#features` |
| Pricing (Free) | `Get Started Free` | `/register` (or `/dashboard` if signed in) |
| Pricing (Pro) | `Upgrade to Pro` | `/register?plan=pro` (or `/settings` if signed in) |
| Bottom CTA | `Create Free Account` | `/register` (or `/dashboard` if signed in) |
| Footer (Product) | `Features`, `AI Capabilities`, `Pricing` | `#features`, `#ai`, `#pricing` |
| Footer (Resources / Legal) | `Documentation`, `Changelog`, `GitHub`, `Privacy Policy`, `Terms of Service` | Valid internal anchors/routes or external links (no broken 404s) |

---

## Verification

- Run `npm run lint` and `npm run build` with zero errors.
- Verify responsive layout on desktop and mobile (Chaos-to-Order stacks vertically with downward arrow on mobile; mobile `Sheet` menu opens and closes on link click).
- Verify interactive controls: ChaosArena physics + Pause/Play button + mouse repulsion, Pricing Monthly/Yearly toggle, and all navigation/CTA links.
