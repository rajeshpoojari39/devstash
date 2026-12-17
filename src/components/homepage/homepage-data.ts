export interface NavLinkItem {
  label: string;
  mobileLabel?: string;
  href: string;
}

export interface PreviewSidebarType {
  label: string;
  count: number;
  colorVar: string;
  active?: boolean;
}

export interface PreviewMiniCard {
  badge: string;
  title: string;
  preview: string;
  isCode?: boolean;
  colorVar: string;
}

export type FeatureIconKey =
  | "code"
  | "sparkles"
  | "search"
  | "terminal"
  | "fileText"
  | "folder";

export interface FeatureCardItem {
  title: string;
  description: string;
  icon: FeatureIconKey;
  colorVar: string;
}

export interface AiChecklistItem {
  highlight: string;
  description: string;
}

export interface FooterColumn {
  heading: string;
  links: {
    label: string;
    href: string;
    external?: boolean;
  }[];
}

export const HOMEPAGE_NAV_LINKS: NavLinkItem[] = [
  { label: "Features", href: "#features" },
  { label: "AI", mobileLabel: "AI Features", href: "#ai" },
  { label: "Pricing", href: "#pricing" },
];

export const PREVIEW_SIDEBAR_TYPES: PreviewSidebarType[] = [
  { label: "Snippets", count: 24, colorVar: "var(--color-snippet)", active: true },
  { label: "Prompts", count: 12, colorVar: "var(--color-prompt)" },
  { label: "Commands", count: 18, colorVar: "var(--color-command)" },
  { label: "Notes", count: 9, colorVar: "var(--color-note)" },
  { label: "Files", count: 6, colorVar: "var(--color-file)" },
  { label: "Images", count: 8, colorVar: "var(--color-image)" },
  { label: "Links", count: 15, colorVar: "var(--color-link)" },
];

export const PREVIEW_MINI_CARDS: PreviewMiniCard[] = [
  {
    badge: "Snippet",
    title: "useDebounce Hook",
    preview: "const debounced = useDebounce(q, 300)",
    isCode: true,
    colorVar: "var(--color-snippet)",
  },
  {
    badge: "Prompt",
    title: "PR Security Audit",
    preview: "Review diff for auth & XSS risks...",
    colorVar: "var(--color-prompt)",
  },
  {
    badge: "Command",
    title: "Kill Port 3000",
    preview: "lsof -ti:3000 | xargs kill -9",
    isCode: true,
    colorVar: "var(--color-command)",
  },
  {
    badge: "Note",
    title: "Postgres Indexing",
    preview: "Composite index order matters for...",
    colorVar: "var(--color-note)",
  },
  {
    badge: "Image",
    title: "Auth Flow Diagram",
    preview: "architecture-v2.png · 420 KB",
    colorVar: "var(--color-image)",
  },
  {
    badge: "URL",
    title: "Tailwind v4 Docs",
    preview: "tailwindcss.com/docs/v4",
    colorVar: "var(--color-link)",
  },
];

export const FEATURE_CARDS: FeatureCardItem[] = [
  {
    title: "Code Snippets",
    description:
      "Save reusable TypeScript, SQL, CSS, and React patterns with syntax highlighting and one-click copy.",
    icon: "code",
    colorVar: "var(--color-snippet)",
  },
  {
    title: "AI Prompts",
    description:
      "Version, refine, and organize your best system prompts, refactoring templates, and agent instructions.",
    icon: "sparkles",
    colorVar: "var(--color-prompt)",
  },
  {
    title: "Instant Search",
    description:
      "Hit ⌘K anywhere to filter across titles, code bodies, tags, and URLs in milliseconds.",
    icon: "search",
    colorVar: "var(--color-link)",
  },
  {
    title: "Commands",
    description:
      "Never google that obscure Docker, Git rebase, or ffmpeg one-liner again. Keep CLI recipes ready.",
    icon: "terminal",
    colorVar: "var(--color-command)",
  },
  {
    title: "Files & Docs",
    description:
      "Attach architecture diagrams, config files, PDFs, and Markdown notes right alongside your code.",
    icon: "fileText",
    colorVar: "var(--color-file)",
  },
  {
    title: "Collections",
    description:
      "Group mixed item types by project, stack, or incident playbook—snippets, links, and commands together.",
    icon: "folder",
    colorVar: "var(--color-note)",
  },
];

export const AI_CHECKLIST_ITEMS: AiChecklistItem[] = [
  {
    highlight: "Auto-Generated Tags",
    description: "from language, framework, and intent",
  },
  {
    highlight: "One-Click Summaries",
    description: "for dense code blocks and docs",
  },
  {
    highlight: "Code Explanation",
    description: "in plain English inside the drawer",
  },
  {
    highlight: "Prompt Optimizer",
    description: "to sharpen LLM instructions",
  },
];

export const AI_DEMO_TAGS: string[] = [
  "#typescript",
  "#rate-limiting",
  "#security",
  "#nextjs-api",
  "#upstash",
];

export const FREE_PLAN_FEATURES: string[] = [
  "Up to 50 items",
  "Up to 3 collections",
  "Snippets, prompts, commands, notes & links",
  "Instant ⌘K search",
];

export const PRO_PLAN_FEATURES: { boldPrefix?: string; text: string }[] = [
  { boldPrefix: "Unlimited", text: "items & collections" },
  { text: "File & image uploads (Cloudflare R2)" },
  { text: "AI auto-tagging & summaries" },
  { text: "Code explanation & prompt optimizer" },
  { text: "Priority support" },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "AI Capabilities", href: "#ai" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "#features" },
      { label: "Changelog", href: "#ai" },
      { label: "GitHub", href: "https://github.com", external: true },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "#pricing" },
      { label: "Terms of Service", href: "#pricing" },
    ],
  },
];
