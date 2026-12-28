# Current Feature

## Status

Not Started

## Goals

<!-- Goals & requirements -->

## Notes

<!-- Any extra notes -->

## History

<!-- Keep this updated. Earliest to latest -->

- **Initial Project Setup & AI Context (2026-08-18)**
  - Initialized Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4.
  - Cleaned up starter template boilerplate and default SVGs.
  - Created project context documentation (`project-overview.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md`) and `GEMINI.md`.
  - Verified build and lint configurations.

- **Dashboard UI Phase 1 (2026-08-18)**
  - Initialized and configured ShadCN UI with Tailwind CSS v4 and `@base-ui/react`.
  - Installed base UI components (`button`, `input`, `badge`, `avatar`, `card`, `dropdown-menu`, `sheet`, `separator`, `tooltip`, `scroll-area`).
  - Configured dark mode by default, Inter font family, and global styling tokens.
  - Created DevStash brand logo component (`src/components/brand/logo.tsx`).
  - Built TopBar component with sidebar toggle button, full-height vertical separator line, search input with `⌘ K` keyboard shortcut badge, and action buttons (`src/components/dashboard/top-bar.tsx`).
  - Created `/dashboard` route with dashboard layout (`src/app/dashboard/layout.tsx`) and placeholders for sidebar (`<h2>Sidebar</h2>`) and main area (`<h2>Main</h2>`).

- **Dashboard UI Phase 2 (2026-08-23)**
  - Created `SidebarProvider` and `useSidebar` context to manage desktop collapse and mobile drawer state (`src/components/dashboard/sidebar-context.tsx`).
  - Built `SidebarContent` component with DevStash logo, collapsible Types section with mock data item types, colors, counts, and active links (`/items/[type]`), collapsible Collections section with starred favorites and all collections with item counts (`/collections/[id]`), and pinned user profile footer with avatar and settings (`src/components/dashboard/sidebar-content.tsx`).
  - Built collapsible desktop `Sidebar` transitioning between `w-64` (full) and `w-16` (icon-only) with tooltips and high-contrast vertical separation line (`src/components/dashboard/sidebar.tsx`).
  - Built responsive mobile drawer `MobileSidebar` using ShadCN `Sheet` (`src/components/dashboard/mobile-sidebar.tsx`).
  - Updated `TopBar` with permanent full logo name, sidebar collapse toggle button, responsive search input with `⌘K` badge, and action buttons (`src/components/dashboard/top-bar.tsx`).
  - Integrated complete sidebar navigation into `src/app/dashboard/layout.tsx` and tuned border tokens in `src/app/globals.css`.

- **Dashboard UI Phase 3 (2026-08-26)**
  - Built 4 metric summary stats cards for Total Items, Total Collections, Favorite Items, and Favorite Collections (`src/components/dashboard/stats-cards.tsx`).
  - Built Collections section with 3-column responsive grid, custom colored card borders, favorite stars, descriptions, type category icons, and 3-dots action menus (`src/components/dashboard/collection-card.tsx`, `src/components/dashboard/collections-section.tsx`).
  - Built Item Card component with category type badges, titles, pin/favorite indicators, tags, formatted timestamps, clipboard copy actions, and action dropdowns (`src/components/dashboard/item-card.tsx`).
  - Built Pinned Items section for pinned items (`src/components/dashboard/pinned-items-section.tsx`).
  - Built Recent Items section displaying 10 latest items (`src/components/dashboard/recent-items-section.tsx`).
  - Assembled main dashboard page (`src/app/dashboard/page.tsx`) and isolated content scrolling to the main section while keeping sidebar and top bar fixed (`src/app/dashboard/layout.tsx`, `src/components/dashboard/sidebar.tsx`).

- **Database Setup: Prisma 7 & Neon PostgreSQL (2026-08-28)**
  - Configured Prisma 7 with Neon PostgreSQL and `@prisma/adapter-pg`.
  - Created centralized configuration (`prisma.config.ts`) with datasource, migrations path, and seed command.
  - Implemented initial Prisma schema (`prisma/schema.prisma`) with `User`, `Account`, `Session`, `VerificationToken`, `Item`, `ItemType`, `Collection`, `ItemCollection`, `Tag` models and `ContentType` enum.
  - Set up singleton Prisma Client (`src/lib/prisma.ts`) importing from generated client `@/generated/prisma/client` with `/src/generated/` added to `.gitignore`.
  - Created and executed initial database migration (`20260828060736_init`).
  - Created seed script (`prisma/seed.ts`) populating default 7 system item types (`snippet`, `prompt`, `command`, `note`, `file`, `image`, `link`).
  - Added database verification test script (`scripts/test-db.ts`) and helper commands (`db:generate`, `db:studio`, `test:db`) in `package.json`.

- **Database Seeding: Sample Data & Demo User (2026-08-28)**
  - Installed `bcryptjs` and `@types/bcryptjs` for secure password hashing.
  - Implemented comprehensive, idempotent database seeding in `prisma/seed.ts`.
  - Populated Demo User (`demo@devstash.io`, password `12345678`, `isPro: false`, verified).
  - Seeded 7 system item types (`snippet`, `prompt`, `command`, `note`, `file`, `image`, `link`).
  - Seeded 5 collections (`React Patterns`, `AI Workflows`, `DevOps`, `Terminal Commands`, `Design Resources`) with 18 sample items, custom tags, and relations.
  - Verified seeding idempotency, database test suite (`npm run test:db`), ESLint, and Next.js production build (`npm run build`).

- **Dashboard Collections: Database Integration (2026-08-29)**
  - Created `src/lib/db/collections.ts` with data fetching functions (`getDashboardCollections`, `getDashboardStats`, `getDefaultUserId`).
  - Implemented dynamic calculation of dominant item type per collection to compute accent border color (`blue`, `purple`, `orange`, `yellow`, `emerald`, `pink`, `neutral`).
  - Extracted distinct item type icons present in collections for bottom preview icons.
  - Converted `/dashboard` page into an async React Server Component fetching collections and stats concurrently with `Promise.all`.
  - Updated `CollectionsSection` and `CollectionCard` to render live collections with empty state support.
  - Updated `StatsCards` to display live database metrics for Total Items, Total Collections, Favorite Items, and Favorite Collections.
  - Added `test:collections` script in `package.json` and verification test in `scripts/test-collections.ts`.
  - Verified with database test suite, ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Dashboard Items: Database Integration (2026-08-29)**
  - Created `src/lib/db/items.ts` with typed database query functions (`getDashboardPinnedItems`, `getDashboardRecentItems`).
  - Derived item card icon, colors, and badge metadata directly from item type relations.
  - Converted `PinnedItemsSection` and `RecentItemsSection` to receive live database items as props, removing mock data dependencies.
  - Configured conditional rendering for `PinnedItemsSection` so it hides when there are zero pinned items.
  - Integrated parallel data fetching in `src/app/dashboard/page.tsx` React Server Component.
  - Created standalone test script `scripts/test-items.ts` and added `test:items` to `package.json`.
  - Verified with database test suite (`npm run test:items`, `npm run test:collections`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Stats & Sidebar: Database Integration (2026-09-01)**
  - Added typed query functions `getSidebarItemTypes`, `getSidebarCollections`, `getSidebarUser`, and `getSidebarData` in `src/lib/db/items.ts`.
  - Implemented dynamic item counts per system item type using `prisma.item.groupBy`.
  - Implemented calculation of dominant item type color indicator for recent collections in sidebar.
  - Converted `src/app/dashboard/layout.tsx` to an async Server Component fetching live sidebar data in parallel.
  - Updated `SidebarContent`, `Sidebar`, and `MobileSidebar` to render live item types, counts, collections, indicators, and user profile, eliminating all mock data dependencies.
  - Added "View all collections" link under the collections list linking to `/collections`.
  - Added `test:sidebar` script in `package.json` and verification test in `scripts/test-sidebar.ts`.
  - Verified with test suite (`npm run test:sidebar`, `npm run test:collections`, `npm run test:items`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Add Pro Badge to Sidebar (2026-09-04)**
  - Added clean, subtle uppercase "PRO" badge to `files` and `images` item types in the sidebar navigation.
  - Used ShadCN UI `Badge` component (`variant="secondary"` with fine-tuned sizing and borders).
  - Integrated badge display across desktop expanded sidebar, mobile drawer, and desktop collapsed icon-only tooltips.
  - Verified with sidebar DB tests (`npm run test:sidebar`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Performance Quick Wins, DB Indexes & Error Boundaries (2026-09-04)**
  - Wrapped `getDefaultUserId()` with `React.cache()` in `src/lib/db/collections.ts` to eliminate duplicate per-request user queries.
  - Bounded collection items relation queries (`take: 20`) in `src/lib/db/items.ts` and `src/lib/db/collections.ts` using Prisma nested query conventions.
  - Memoized `SidebarProvider` context value in `src/components/dashboard/sidebar-context.tsx` with `React.useMemo`.
  - Upgraded clipboard copy handler in `src/components/dashboard/item-card.tsx` with async `try/catch` error handling.
  - Removed duplicate `<TooltipProvider>` from `src/components/dashboard/sidebar-content.tsx` while retaining `src/lib/mock-data.ts`.
  - Added accessibility attributes (`aria-label="Search items"` in `top-bar.tsx` and `aria-expanded` on sidebar accordion headers).
  - Added composite & foreign key indexes to Prisma schema for `isPinned`, `isFavorite`, `updatedAt`, and join table lookups; generated and applied migration `20260904080106_add_performance_indexes`.
  - Created reusable `Skeleton` UI component (`src/components/ui/skeleton.tsx`), Suspense streaming fallback (`src/app/dashboard/loading.tsx`), route error boundary (`src/app/dashboard/error.tsx`), and global error boundary (`src/app/error.tsx`).
  - Added integer and bounds validation (`safeLimit`) for items and collections database queries.
  - Verified with database test suite (`npm run test:sidebar`, `npm run test:collections`, `npm run test:items`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Auth Setup: NextAuth v5 + GitHub Provider (Phase 1) (2026-09-14)**
  - Installed NextAuth v5 (`next-auth@beta`) and `@auth/prisma-adapter`.
  - Implemented Edge-compatible split configuration pattern (`src/auth.config.ts` and `src/auth.ts`).
  - Configured GitHub OAuth provider with `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`.
  - Exported auth route handlers in `src/app/api/auth/[...nextauth]/route.ts`.
  - Implemented route protection using Next.js 16 Proxy in `src/proxy.ts` guarding `/dashboard/*` with redirect to `/api/auth/signin`.
  - Extended NextAuth `Session` and `JWT` types with `user.id` (`src/types/next-auth.d.ts`).
  - Added test script `scripts/test-auth.ts` (`npm run test:auth`).
  - Verified with auth test suite, ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Auth Credentials & User Registration (Phase 2) (2026-09-14)**
  - Added NextAuth v5 Credentials provider with Edge placeholder in `src/auth.config.ts`.
  - Implemented database user lookup and `bcryptjs` password validation in `src/auth.ts`.
  - Created user registration API route at `src/app/api/auth/register/route.ts` with payload validation, duplicate email prevention, password hashing, and user creation.
  - Added test suite `scripts/test-auth-credentials.ts` and updated `npm run test:auth`.
  - Verified with database test suite (`npm run test:auth`, `npm run test:db`, `npm run test:collections`, `npm run test:items`, `npm run test:sidebar`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Auth UI - Sign In, Register & Sign Out (Phase 3) (2026-09-15)**
  - Created reusable `UserAvatar` component with automatic initials generation (`src/components/ui/user-avatar.tsx`).
  - Built custom dark-themed Sign In page (`src/app/sign-in/page.tsx`, `src/components/auth/sign-in-form.tsx`) with GitHub OAuth and credentials login.
  - Built custom Register page (`src/app/register/page.tsx`, `src/components/auth/register-form.tsx`) with form validation and redirect on success.
  - Built authenticated User Profile page (`src/app/profile/page.tsx`, `src/components/profile/profile-card.tsx`).
  - Updated sidebar user profile footer with `UserAvatar` and upward/right `DropdownMenu` with Profile link and direct session sign-out action (`src/components/dashboard/sidebar-content.tsx`).
  - Configured NextAuth custom pages (`pages.signIn: "/sign-in"`) in `src/auth.config.ts` and route protection in `src/proxy.ts`.
  - Added automated test suite `scripts/test-auth-ui.ts` and updated `npm run test:auth`.
  - Verified with test suites (`npm run test:auth`, `npm run test:sidebar`, `npm run test:collections`, `npm run test:items`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Email Verification on Register (via Resend) (2026-09-24)**
  - Integrated Resend email API SDK and initialized singleton client in `src/lib/email/resend.ts`.
  - Created branded, responsive HTML & plaintext email templates in `src/lib/email/templates/verification-email.ts` and dispatch utility in `src/lib/email/index.ts`.
  - Implemented secure token generation (`generateVerificationToken`), token verification (`verifyEmailToken`), and database management in `src/lib/tokens.ts` using PostgreSQL `VerificationToken` table.
  - Updated registration endpoint (`POST /api/auth/register`) to create unverified accounts, generate tokens, and send verification emails.
  - Created resend verification endpoint (`POST /api/auth/resend-verification`) and verification API (`GET`/`POST` `/api/auth/verify-email`).
  - Created dedicated email verification page (`src/app/verify-email/page.tsx`, `src/components/auth/verify-email-card.tsx`) with auto-verification and error handling.
  - Added NextAuth Credentials auth guard throwing `EmailNotVerifiedError` in `src/auth.ts` to block unverified sign-in.
  - Updated `RegisterForm` with "Check your inbox" screen and `SignInForm` with verification success alert and unverified notice with resend button.
  - Added test suite `scripts/test-email-verification.ts` (`npm run test:email`) and database user cleanup utility `scripts/cleanup-non-demo-users.ts` (`npm run db:clean-users`).
  - Verified with full test suite (`npm run test:auth`), database explorer (`npm run test:db`), ESLint (`npm run lint`), and Next.js production build (`npm run build`).

- **Email Verification Toggle Feature Flag (2026-09-25)**
  - Added centralized `isEmailVerificationEnabled()` configuration helper in `src/lib/email/index.ts` checking `ENABLE_EMAIL_VERIFICATION` / `NEXT_PUBLIC_ENABLE_EMAIL_VERIFICATION` (defaulting to disabled `false`).
  - Updated registration endpoint (`POST /api/auth/register`) to automatically mark users verified (`emailVerified: new Date()`) and skip tokens/Resend emails when verification is disabled.
  - Updated NextAuth Credentials `authorize` guard in `src/auth.ts` to only require verification when `isEmailVerificationEnabled()` is true.
  - Updated `RegisterForm` to redirect directly to sign-in on unverified flow and `SignInForm` with clean account creation confirmation.
  - Guarded `POST /api/auth/resend-verification` endpoint when verification is disabled.
  - Documented `ENABLE_EMAIL_VERIFICATION` in `.env.example` with Resend domain guidance.
  - Updated `scripts/test-email-verification.ts` to verify both disabled and enabled states.
  - Verified with full authentication test suite (`npm run test:auth`), ESLint (`npm run lint`), and Turbopack production build (`npm run build`).

- **Forgot Password & Reset Functionality (2026-09-26)**
  - Implemented password reset token management (`generatePasswordResetToken`, `verifyPasswordResetToken`, `deletePasswordResetToken`) in `src/lib/tokens.ts` reusing existing `VerificationToken` model with scoped `reset:<email>` identifiers and 1-hour expiration.
  - Created branded, dark-themed HTML & plaintext password reset email templates in `src/lib/email/templates/reset-password-email.ts` and dispatch helper `sendPasswordResetEmail` in `src/lib/email/index.ts`.
  - Built backend API endpoints: `POST /api/auth/forgot-password` (with user enumeration protection) and `POST /api/auth/reset-password` (with `bcryptjs` password hashing and token consumption).
  - Built frontend pages & UI components: `ForgotPasswordForm` (`src/components/auth/forgot-password-form.tsx`, `src/app/forgot-password/page.tsx`), `ResetPasswordForm` (`src/components/auth/reset-password-form.tsx`, `src/app/reset-password/page.tsx`), and added "Forgot password?" link and reset success banner to `SignInForm` (`src/components/auth/sign-in-form.tsx`).
  - Updated route proxy middleware in `src/proxy.ts` to redirect authenticated users accessing forgot/reset password pages to `/dashboard`.
  - Added comprehensive automated test suite `scripts/test-forgot-password.ts` and registered `test:forgot-password` in `package.json` integrated with `npm run test:auth`.
  - Verified with full authentication test suite (`npm run test:auth`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Profile Page & Account Management (2026-09-26)**
  - Integrated persistent dashboard navigation shell (`TopBar`, collapsible `Sidebar`, and `MobileSidebar`) into `/profile` route (`src/app/profile/layout.tsx`).
  - Built responsive 2-column full-width profile view displaying user details, avatar, join date, tier, and auth provider (`src/app/profile/page.tsx`, `src/components/profile/profile-card.tsx`).
  - Implemented usage statistics overview and 7-type breakdown grid (`snippet`, `prompt`, `command`, `note`, `file`, `image`, `link`) with icons, counts, PRO badges, and direct filtering links (`src/components/profile/profile-stats.tsx`, `src/lib/db/profile.ts`).
  - Implemented Change Password functionality for credentials users with validation and backend API endpoint (`src/components/profile/change-password-dialog.tsx`, `src/app/api/user/change-password/route.ts`).
  - Implemented Delete Account workflow with safety confirmation ("DELETE"), demo user protection, and cascading database cleanup (`src/components/profile/delete-account-dialog.tsx`, `src/app/api/user/account/route.ts`).
  - Created reusable Base UI dialog component (`src/components/ui/dialog.tsx`).
  - Added automated test suite `scripts/test-profile.ts` (`npm run test:profile`).
  - Verified with test suite, ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Auth Security Review & Hardening (2026-09-27)**
  - Performed comprehensive security review of authentication and authorization flows using `.agents/agents/auth-auditor` and generated `docs/audit-results/AUTH_SECURITY_REVIEW.md`.
  - Fixed email enumeration on resend verification endpoint (`src/app/api/auth/resend-verification/route.ts`) by returning uniform generic 200 responses.
  - Implemented atomic password reset transaction helper `consumePasswordResetTokenAndSetPassword` in `src/lib/tokens.ts` and updated `src/app/api/auth/reset-password/route.ts` with `prisma.$transaction`.
  - Added server-side RSC authentication redirect guard in `src/app/dashboard/page.tsx` to prevent unauthenticated fallback queries.
  - Synchronized NextAuth v5 environment variables in `.env.example` (`AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`) and updated `context/project-overview.md`.
  - Verified with full test suite (`npm run test:auth`), ESLint (`npm run lint`), and Next.js Turbopack build.

- **Rate Limiting for Auth (2026-09-27)**
  - Installed `@upstash/ratelimit` and `@upstash/redis` for serverless-compatible rate limiting.
  - Implemented reusable rate limiting utility in `src/lib/rate-limit.ts` using sliding window algorithm, robust client IP extraction, compound identifier keys (`IP:email`), and resilient fail-open error handling.
  - Protected critical authentication endpoints with dedicated limits: Credentials login (5 attempts / 15 min by IP + email via `RateLimitError` in `src/auth.ts`), Registration (3 attempts / 1 hour by IP), Forgot Password (3 attempts / 1 hour by IP), Reset Password (5 attempts / 15 min by IP), and Resend Verification (3 attempts / 15 min by IP + email).
  - Standardized 429 Too Many Requests responses with `Retry-After`, `X-RateLimit-*` headers, and human-readable remaining wait times.
  - Enhanced frontend `SignInForm` to display user-friendly rate limit notices and retry guidance.
  - Documented `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.example`.
  - Added automated test suite `scripts/test-rate-limit.ts` and registered `test:rate-limit` integrated with `npm run test:auth`.
  - Verified with full test suite (`npm run test:auth`, `npm run test:profile`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Dashboard Item Card Left Border Color (2026-09-29)**
  - Added 2px left accent border (`border-l-2`) to dashboard `ItemCard` component (`src/components/dashboard/item-card.tsx`).
  - Styled `borderLeftColor` dynamically using the item type color (`itemType.color`), ensuring snippets, prompts, commands, notes, links, files, and images display category-coded left borders.
  - Verified with test suite (`npm run test:items`) and Next.js Turbopack build (`npm run build`).

- **Items List View (2026-09-29)**
  - Created dynamic route at `/items/[type]` (`src/app/items/[type]/page.tsx`) with dynamic metadata and Next.js 16 async route `params` resolution.
  - Implemented typed database queries `getItemTypeBySlug` and `getItemsByType` in `src/lib/db/items.ts` supporting both singular and plural item type slugs (e.g., `/items/snippets` & `/items/snippet`).
  - Created client-safe utility module `src/lib/item-utils.ts` for title formatting, description generation, PRO badge checks, and icon mapping.
  - Built responsive 2-column item grid (`grid grid-cols-1 md:grid-cols-2 gap-4`) rendering `ItemCard` components with category-colored left accent borders.
  - Built `ItemsListHeader` with breadcrumbs, icon, item count badge, PRO badge, and description, and `ItemsEmptyState` for categories with 0 items.
  - Built `ItemsLayout` (`src/app/items/layout.tsx`), Suspense skeleton (`src/app/items/[type]/loading.tsx`), and error boundary (`src/app/items/[type]/not-found.tsx`).
  - Updated `src/proxy.ts` to protect `/items` routes and updated `SidebarContent` active link highlighting for singular and plural slugs.
  - Added automated test suite `scripts/test-items-by-type.ts` and registered `test:items-by-type` in `package.json`.
  - Verified with test suite (`npm run test:items-by-type`, `npm run test:items`, `npm run test:sidebar`, `npm run test:profile`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Setup Vitest for Unit Testing (2026-10-01)**
  - Installed and configured Vitest (`vitest`, `vite-tsconfig-paths`, `@vitest/coverage-v8`) in `vitest.config.mts`.
  - Configured `node` test environment specifically scoped to server actions (`src/actions/**/*.ts`) and utility functions (`src/lib/**/*.ts`), excluding React UI components.
  - Configured TypeScript path aliases (`@/*` -> `./src/*`) and v8 coverage analysis.
  - Added `npm test` (`vitest run`), `npm run test:watch` (`vitest`), and `npm run test:coverage` (`vitest run --coverage`) to `package.json`.
  - Created initial unit test suites: `src/lib/utils.test.ts` (Tailwind class merger), `src/lib/item-utils.test.ts` (slug normalization, titles, descriptions, PRO badges, icon mappings), `src/lib/email/index.test.ts` (email flags, base URL derivation, templates), and `src/lib/rate-limit.test.ts` (IP extraction, composite key identifiers, fail-open behavior, 429 response builders).
  - Updated project documentation: `context/ai-interaction.md` (testing step 4 & guidelines), `context/coding-standards.md` (unit testing standards), and `GEMINI.md` (test commands & agent verification rules).
  - Verified full test suite (`npm test`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Responsive 3-Column Item Listing & Vertical Card Layout (2026-10-01)**
  - Converted item listing view (`/items/[type]`) and skeleton loader (`src/app/items/[type]/loading.tsx`) to a responsive 3-column grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`).
  - Refactored `ItemCard` (`src/components/dashboard/item-card.tsx`) to use a consistent vertical card layout across all screen sizes, providing full width for title, description, and tags, with bottom-right quick actions.
  - Verified with unit test suite (`npm test`), database test scripts (`npm run test:items-by-type`, `npm run test:items`), ESLint (`npm run lint`), and Next.js Turbopack build (`npm run build`).

- **Item Drawer (2026-10-03)**
  - Built right-side slide-in detail drawer using shadcn/ui `Sheet` (`src/components/items/item-drawer.tsx`) acting as the primary item detail view across the dashboard and items listing pages.
  - Built interactive action bar with Favorite (star icon with active gold fill), Pin (rotated accent state), Copy (with clipboard feedback), Edit, and right-aligned Delete.
  - Implemented responsive viewport scaling: compact icon buttons on mobile (≤640px), 480px–500px on tablet (640px–1024px), and 40%–45% width on desktop.
  - Created client wrapper `ItemDrawerProvider` and `useItemDrawer()` hook (`src/components/items/item-drawer-context.tsx`) managing drawer open state across React Server Component layouts.
  - Updated `ItemCard` (`src/components/dashboard/item-card.tsx`) to open the drawer on card/title click or dropdown "View" click without page navigation.
  - Implemented typed query function `getItemById` in `src/lib/db/items.ts` with joins for item types, tags, and collections.
  - Created authenticated API route handler `GET /api/items/[id]` (`src/app/api/items/[id]/route.ts`) with NextAuth session validation.
  - Added `formatLongDate` utility and unit tests (`src/lib/item-utils.test.ts`), plus database test script (`scripts/test-item-detail.ts`).
  - Verified with full test suite (`npm test`), database test scripts (`npm run test:item-detail`, `npm run test:items`, `npm run test:items-by-type`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Item Drawer — Edit Mode (2026-10-04)**
  - Implemented inline edit mode toggle in `ItemDrawer` (`src/components/items/item-drawer.tsx`) switching between read-only view and controlled form inputs without closing or reloading the drawer.
  - Implemented edit mode action bar with Cancel and Save buttons (disabled on empty title, with loading spinner).
  - Created controlled form inputs for all item types: title (required), description (optional), tags (comma-separated), content (monospaced textarea for snippets/prompts/commands/notes), language (snippets/commands), and URL (links), with read-only badges for collections, file attachments, and timestamps.
  - Implemented reusable `Textarea` (`src/components/ui/textarea.tsx`) and `Sonner` toast notifications (`src/components/ui/sonner.tsx`, `src/app/layout.tsx`).
  - Created pure Zod validation schemas in `src/lib/validations/item.ts` (`updateItemSchema`) and server action `updateItem` in `src/actions/items.ts` with NextAuth session validation and ownership checks.
  - Added typed query function `updateItem` in `src/lib/db/items.ts` with tag upserting and relation reconnects (`tags: { set: [{ name }] }`).
  - Added comprehensive Vitest unit tests in `src/actions/items.test.ts` (9 tests) and database test script in `scripts/test-item-edit.ts`.
  - Verified with full test suite (`npm test`), database tests (`npm run test:item-edit`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Delete Item Functionality (2026-10-06)**
  - Built database deletion query helper `deleteItem(itemId, userId)` in `src/lib/db/items.ts` with user ownership validation.
  - Implemented authenticated server action `deleteItem(itemId)` in `src/actions/items.ts` with session validation, ownership authorization, and typed `ActionResult`.
  - Created reusable `DeleteItemDialog` confirmation component (`src/components/items/delete-item-dialog.tsx`) using ShadCN UI / Base UI dialog primitives with warning description, item title display, and loading spinner.
  - Elevated modal backdrop and content z-index (`z-[60]` in `src/components/ui/dialog.tsx`) and integrated top-level confirmation state in `ItemDrawer` (`src/components/items/item-drawer.tsx`) to guard sheet dismissal and suppress drawer close buttons during confirmation.
  - Integrated deletion confirmation in `ItemDrawer` action bar and `ItemCard` (`src/components/dashboard/item-card.tsx`) 3-dots dropdown menu with Sonner success toast notifications.
  - Added 5 Vitest unit tests in `src/actions/items.test.ts` (`55 passed`) and database integration test script in `scripts/test-item-delete.ts` (`npm run test:item-delete`).
  - Verified with full test suite (`npm test`), database test scripts (`npm run test:item-delete`, `npm run test:items`, `npm run test:item-detail`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Item Create (2026-10-06)**
  - Implemented responsive `CreateItemDialog` modal component supporting 5 item types (`snippet`, `prompt`, `command`, `note`, `link`) with adaptive field rendering and full-page mobile scaling (`src/components/items/create-item-dialog.tsx`).
  - Integrated "New Item" top bar action button with dynamic route-aware default category pre-selection (`src/components/dashboard/top-bar.tsx`).
  - Created pure Zod input validation schema `createItemSchema` and `CreateItemInput` type (`src/lib/validations/item.ts`).
  - Implemented typed database creation query `createItem` in `src/lib/db/items.ts` with tag upserting, item type resolution, and `ContentType` assignment.
  - Built authenticated `createItem` server action in `src/actions/items.ts` with NextAuth session validation, Sonner toast notifications, and Next.js route revalidations (`/dashboard`, `/items`, `/items/[type]`).
  - Added 12 Vitest unit tests in `src/actions/items.test.ts` (totaling 67 test suite passes) and database integration test script `scripts/test-item-create.ts` (`npm run test:item-create`).
  - Verified with full test suite (`npm test`), database test scripts (`npm run test:item-create`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **Monaco Code Editor (2026-10-10)**
  - Created reusable `CodeEditor` component (`src/components/ui/code-editor.tsx`) wrapping Monaco Editor with custom `"devstash-dark"` theme.
  - Added macOS window dots (red/yellow/green) styling and interactive header with uppercase language badge and quick copy button with feedback state.
  - Implemented fluid auto-height sizing with minimum height and maximum height capped at 400px with theme-matched scrollbars.
  - Replaced `<Textarea>` with `CodeEditor` for `snippet` and `command` item types in `ItemDrawer` (both read-only display and edit modes) and `CreateItemDialog`.
  - Retained standard `<Textarea>` for non-code types (`prompt`, `note`).
  - Added `normalizeMonacoLanguage` utility mapping CLI shells and language aliases with full Vitest unit test coverage.
  - Verified with full test suite (`npm test` - 70 passing tests), database integration test suite (`test:item-detail`, `test:item-create`, `test:item-edit`, `test:item-delete`), ESLint (`npm run lint`), and Next.js Turbopack build (`npm run build`).

- **Markdown Editor (2026-10-10)**
  - Installed `react-markdown` and `remark-gfm` for GitHub Flavored Markdown support.
  - Created reusable `MarkdownEditor` component (`src/components/ui/markdown-editor.tsx`) with Write and Preview tabs, dark theme container styling (`bg-[#1e1e1e]`), macOS window dots header (`bg-[#2d2d2d]`), and copy-to-clipboard button with visual feedback.
  - Supported read-only mode (`readOnly={true}`, displaying Preview only) and interactive edit mode (Write/Preview toggle).
  - Built dark mode markdown typography styles for headings (h1–h6), code blocks, inline tags, lists, task checkboxes, blockquotes, links, and tables, with generous initial height (`minHeight={180-200px}`).
  - Integrated `MarkdownEditor` across `CreateItemDialog` (`src/components/items/create-item-dialog.tsx`) and `ItemDrawer` (`src/components/items/item-drawer.tsx` in both view and edit modes) for `prompt` and `note` types while keeping `CodeEditor` for `snippet` and `command`.
  - Added `isCodeItemType` and `isMarkdownItemType` utilities with Vitest unit tests in `src/lib/item-utils.test.ts`.
  - Verified with full unit test suite (`npm test` - 74 passing tests), database integration test scripts (`test:item-detail`, `test:item-edit`, `test:item-create`, `test:item-delete`), ESLint (`npm run lint`), and Next.js Turbopack production build (`npm run build`).

- **File Upload with Cloudflare R2 (2026-10-31)**
  - Configured Cloudflare R2 S3-compatible client singleton in `src/lib/storage/r2.ts` with size/MIME validation (5MB max for images, 10MB max for documents).
  - Built authenticated upload endpoint `POST /api/upload` and streaming download proxy route `GET /api/download` with user-level access isolation to eliminate CORS issues.
  - Built reusable `FileUpload` component with drag-and-drop, upload progress bar, and instant image thumbnail preview (`src/components/ui/file-upload.tsx`).
  - Updated `CreateItemDialog` with 7-column category selector supporting `file` and `image` item types and auto-populating titles from filenames.
  - Updated `ItemDrawer` to render image previews and attachment download cards with proxy download link.
  - Updated `ItemCard` to display image thumbnail previews, file size badges, and quick download dropdown actions.
  - Updated `src/lib/db/items.ts` to persist `fileUrl`, `fileName`, and `fileSize` with `contentType: "FILE"`, and delete objects from Cloudflare R2 upon item deletion.
  - Added 24 storage utility unit tests (`src/lib/storage/r2.test.ts`), extended server action tests (`src/actions/items.test.ts`), and updated DB integration test script (`scripts/test-item-create.ts`).
  - Verified with full unit test suite (107 tests passing), ESLint (0 errors, 0 warnings), Neon PostgreSQL database test, and Next.js Turbopack production build (`npm run build`).

- **Image Gallery View & Thumbnail Display (2026-11-01)**
  - Created dedicated `ImageThumbnailCard` component (`src/components/items/image-thumbnail-card.tsx` and re-export in `image-card.tsx`) featuring 16:9 aspect ratio (`aspect-video`), `object-cover` sizing, subtle 5% hover zoom transition (`group-hover:scale-105 duration-300`), pin/favorite indicators, tags, and action dropdown menu.
  - Updated category view route (`/items/[type]`) with `isImageItemType` detection to render image collections in a responsive 3-column gallery grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`).
  - Fixed resting image blurriness across Chromium/WebKit on Windows by adding permanent GPU compositing and hardware acceleration (`transform-gpu`, `will-change-transform`, `[backface-visibility:hidden]`, `[transform:translateZ(0)]`, `[isolation:isolate]`, and `decoding="async"`) across `ImageThumbnailCard`, `ItemCard`, `FileUpload`, and `ItemDrawer`.
  - Redesigned desktop dashboard image card layout in `ItemCard` (`src/components/dashboard/item-card.tsx`) with compact 16:9 thumbnail previews, perfectly preserving standard ~110px card height, typography, and title/description vertical baseline alignment.
  - Verified with full Vitest unit test suite (107 tests passing), database integration test (`npm run test:items-by-type`), ESLint (0 errors, 0 warnings), and Next.js production build (`npm run build`).

- **File List View Display (2026-11-01)**
  - Updated `/items/files` (and singular `/items/file`) category view route to display items as a single-column table/list view instead of grid cards.
  - Built `FileListItem` component (`src/components/items/file-list-item.tsx` and re-export in `file-item.tsx`) with category-colored left accent borders, extension-specific file icons, formatted file size, upload dates, direct proxy download button, and 3-dots action menu.
  - Implemented `getFileExtension` and `getFileIconInfo` in `src/lib/item-utils.ts` mapping 9 file categories (PDF, Code, Archive, Spreadsheet, Document, Image, Audio, Video, Generic) with 13 Vitest unit tests in `src/lib/item-utils.test.ts`.
  - Isolated action button clicks with `stopPropagation` to prevent accidentally triggering drawer expansion, while clicking anywhere on the row opens `ItemDrawer`.
  - Added desktop table headers (`File Name`, `Size`, `Uploaded`, `Actions`) and responsive mobile stacking.
  - Verified with full unit test suite (120 tests passing), ESLint (0 errors, 0 warnings), TypeScript check, and Next.js Turbopack production build.

- **Security Hardening, Performance Quick Wins & Audit Fixes (2026-11-01)**
  - Hardened authentication sign-in flow by sanitizing `callbackUrl` against open redirects (`src/components/auth/sign-in-form.tsx`).
  - Added strict regex key validation, sandboxed CSP headers (`Content-Security-Policy: default-src 'none'; sandbox`), `X-Content-Type-Options: nosniff`, and forced attachment for SVGs in streaming download proxy (`src/app/api/download/route.ts`).
  - Converted static presentation components (`items-list-header.tsx`, `items-empty-state.tsx`, `profile-stats.tsx`) to React Server Components.
  - Deduplicated `formatFileSize` and `typeIconMap` helpers in `ItemDrawer` by importing centralized utilities from `src/lib/item-utils.ts`.
  - Optimized database item mutations by replacing sequential tag upsert loops with batched `prisma.tag.createMany({ skipDuplicates: true })` in `src/lib/db/items.ts`.
  - Wired interactive Star (Favorite) and Pin toggle persistence in `ItemDrawer` via `updateItem` server action with optimistic feedback and full Vitest unit test coverage.
  - Added and strictly enforced Upstash rate limiting on authenticated file uploads (`POST /api/upload`) configured at 20 requests per hour per client IP and user identity composite (`src/app/api/upload/route.ts`).
  - Closed tenant isolation and data leakage vulnerabilities by removing `prisma.user.findFirst()` from `getDefaultUserId()` in `src/lib/db/collections.ts`, returning empty defaults for unauthenticated queries in `getSidebarData()` (`src/lib/db/items.ts`), and adding session redirect guards across `DashboardLayout`, `ItemsLayout`, and `ProfileLayout`.
  - Hardened image optimization in `next.config.ts` by replacing wildcard `hostname: "**"` with strict remote patterns for Cloudflare R2 and OAuth avatar providers (`*.r2.cloudflarestorage.com`, `*.r2.dev`, `avatars.githubusercontent.com`, `lh3.googleusercontent.com`, `localhost`).
  - Bounded sidebar collection queries with `take: 20` in `getSidebarCollections` (`src/lib/db/items.ts`).
  - Optimized image components with Next.js `<Image />` across `item-card.tsx`, `image-thumbnail-card.tsx`, and `file-upload.tsx`.
  - Added orphaned R2 storage cleanup in `deleteUserAccount` (`src/lib/db/profile.ts`) before removing user database records.
  - Disabled placeholder action items in `collection-card.tsx` and deleted redundant legacy components (`separator.tsx`, `file-item.tsx`, `image-card.tsx`).
  - Verified with ESLint (0 errors, 0 warnings), TypeScript check (`tsc --noEmit` passing with 0 errors), and full Vitest unit test suite (128 passing tests across 6 test suites).

- **Collection Create (2026-11-26)**
  - Wired up the "New Collection" button in `TopBar` (`src/components/dashboard/top-bar.tsx`) across desktop and mobile viewports to open `CreateCollectionDialog`.
  - Built responsive `CreateCollectionDialog` modal (`src/components/collections/create-collection-dialog.tsx`) with required `name` and optional `description` fields, inline validation, loading state, Sonner toast notifications (`toast.success` / `toast.error`), and `router.refresh()` so dashboard stats, collections grid, and sidebar immediately reflect newly created collections.
  - Added Zod validation schema `createCollectionSchema` (`src/lib/validations/collection.ts`) and user-scoped `createCollection` database helper (`src/lib/db/collections.ts`).
  - Created authenticated `GET` and `POST /api/collections` route handler (`src/app/api/collections/route.ts`) with NextAuth session resolution, Zod validation, and `revalidatePath` calls.
  - Added 11 Vitest unit tests (`src/lib/validations/collection.test.ts`, `src/lib/db/collections.test.ts`) and verified with `npm test` (139 passing tests), `npm run test:collections`, `npm run lint`, `npx tsc --noEmit`, and `npm run build`.

- **Item Collection Assignment (2026-11-26)**
  - Added optional `collectionIds` Zod validation to `createItemSchema` and `updateItemSchema` (`src/lib/validations/item.ts`).
  - Updated `createItem` and `updateItem` database helpers (`src/lib/db/items.ts`) with `normalizeAndVerifyCollectionIds` to deduplicate collection IDs, enforce user ownership checks, create `ItemCollection` memberships on create, and diff additions/removals on update while preserving memberships when `collectionIds` is omitted.
  - Wired `collectionIds` through `createItem` and `updateItem` server actions (`src/actions/items.ts`) with route revalidation for `/dashboard`, `/items`, `/items/[type]`, and `/collections`.
  - Built reusable multi-select `CollectionSelector` component (`src/components/items/collection-selector.tsx`) fetching available collections from `GET /api/collections` with removable collection chips, inline searchable listbox, and loading/error/retry states.
  - Integrated `CollectionSelector` into `CreateItemDialog` (`src/components/items/create-item-dialog.tsx`) and `ItemDrawer` edit mode (`src/components/items/item-drawer.tsx`).
  - Added Vitest unit tests in `src/actions/items.test.ts` and `src/lib/db/items.test.ts` and verified with `npm test` (147 passing tests), `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

- **Collections Pages (/collections & /collections/[id]) (2026-11-26)**
  - Created `/collections` route (`src/app/collections/page.tsx`), shared authenticated layout (`src/app/collections/layout.tsx`), and loading skeleton (`src/app/collections/loading.tsx`) displaying all user collections in a responsive 3-column grid using existing `CollectionCard` components.
  - Created `/collections/[id]` route (`src/app/collections/[id]/page.tsx`), loading skeleton (`src/app/collections/[id]/loading.tsx`), and not-found boundary (`src/app/collections/[id]/not-found.tsx`) displaying collection metadata, empty state, and assigned items using existing `ItemCard` components wired to `ItemDrawerProvider`.
  - Extended `src/lib/db/collections.ts` with shared `computeCollectionPresentation` / `mapCollectionSummary` helpers, user-scoped `getAllCollections`, and request-cached `getCollectionById`.
  - Extracted request-cached `getAuthenticatedUserId` and `requireAuthenticatedUserId` helpers in `src/lib/auth.ts` for route authentication.
  - Updated `CollectionCard` (`src/components/dashboard/collection-card.tsx`) so the entire card links to `/collections/[id]` (with isolated 3-dots dropdown menu and keyboard focus ring) and verified "View all collections" links in `SidebarContent` (`src/components/dashboard/sidebar-content.tsx`), while fixing `ScrollArea` `min-h-0 overflow-hidden` flex clipping on the sidebar user profile footer.
  - Added Vitest unit tests in `src/lib/db/collections.test.ts` and `src/lib/auth.test.ts` and verified with `npm test` (162 passing tests), `npm run test:collections`, `npx tsc --noEmit`, `npm run lint`, and `npx next build --webpack`.

- **Collection Edit, Delete & Favorite UI (2026-11-26)**
  - Added header action buttons (`CollectionDetailActions` in `src/components/collections/collection-detail-actions.tsx`) on `/collections/[id]` (`src/app/collections/[id]/page.tsx`) for **Favorite** (UI-only Star button), **Edit**, and **Delete** (redirecting to `/collections` after deletion).
  - Built `EditCollectionDialog` (`src/components/collections/edit-collection-dialog.tsx`) for editing collection metadata (`name`, `description`) and `DeleteCollectionDialog` (`src/components/collections/delete-collection-dialog.tsx`) confirming that items remain intact in the user's stash while removing only the collection and its memberships.
  - Updated `CollectionCard` (`src/components/dashboard/collection-card.tsx`) on `/dashboard` and `/collections` so the 3-dots dropdown exposes **Edit**, **Favorite** (disabled placeholder), and **Delete**, while clicking anywhere else on the card navigates to `/collections/[id]`.
  - Added Zod schema `updateCollectionSchema` (`src/lib/validations/collection.ts`), user-scoped `updateCollection` and `deleteCollection` DB helpers (`src/lib/db/collections.ts`), and Next.js server actions (`src/actions/collections.ts`) with route revalidation.
  - Added Vitest unit tests in `src/lib/validations/collection.test.ts`, `src/lib/db/collections.test.ts`, and `src/actions/collections.test.ts` and verified with `npm test` (185 passing tests), `npm run test:collections`, `npx tsc --noEmit`, `npm run lint`, and `npx next build --webpack`.

- **Global Search / Command Palette (2026-12-01)**
  - Installed `cmdk` and built shadcn-compatible `Command` UI primitives (`src/components/ui/command.tsx`) integrated with `@base-ui/react/dialog`.
  - Added user-scoped search data fetching (`getSearchableItems` in `src/lib/db/items.ts`, `getGlobalSearchData` in `src/lib/db/search.ts`) reusing `getAllCollections` (`src/lib/db/collections.ts`) and pre-fetching search data in parallel across authenticated layouts (`src/app/dashboard/layout.tsx`, `src/app/items/layout.tsx`, `src/app/collections/layout.tsx`, `src/app/profile/layout.tsx`).
  - Built `CommandPalette` (`src/components/search/command-palette.tsx`) with `Cmd+K` / `Ctrl+K` shortcut, grouped **Items** (with type icon and content preview) and **Collections** (with item count), full keyboard navigation, item drawer opening, and collection page navigation, wired to `TopBar` (`src/components/dashboard/top-bar.tsx`).
  - Implemented `scoreSearchMatch` (`src/lib/search-utils.ts`) along with `buildContentPreview` and `extractSearchLabel` (`src/lib/item-utils.ts`) for accurate client-side fuzzy matching without scattered false positives over content previews.
  - Added Vitest unit tests in `src/lib/search-utils.test.ts`, `src/lib/db/search.test.ts`, `src/lib/db/items.test.ts`, and `src/lib/item-utils.test.ts` and verified with `npm test` (201 passing tests), `tsc --noEmit`, `npm run lint`, and `next build --webpack`.

- **Pagination (2026-12-12)**
  - Created `src/lib/pagination.ts` exporting constants (`ITEMS_PER_PAGE = 21`, `COLLECTIONS_PER_PAGE = 21`, `DASHBOARD_COLLECTIONS_LIMIT = 6`, `DASHBOARD_RECENT_ITEMS_LIMIT = 10`) and pure helpers (`parsePageParam`, `getPaginationInfo`, `buildPageHref`, `getVisiblePageNumbers`).
  - Added count-first, clamped `skip`/`take` paginated database helpers: `getItemsByTypePaginated` (`src/lib/db/items.ts`), `getCollectionByIdPaginated`, and `getAllCollectionsPaginated` (`src/lib/db/collections.ts`), and defaulted dashboard queries to the new limit constants.
  - Built reusable Server Component `PaginationControls` (`src/components/ui/pagination-controls.tsx`) with numbered page links, ellipsis markers, active page indicator (`aria-current="page"`), and greyed-out disabled `Previous`/`Next` controls (`aria-disabled="true"`).
  - Wired pagination into `/items/[type]`, `/collections`, and `/collections/[id]` (using Next.js 16 async `params`/`searchParams`) and updated `/dashboard` to pass `DASHBOARD_COLLECTIONS_LIMIT` and `DASHBOARD_RECENT_ITEMS_LIMIT`.
  - Added Vitest unit tests in `src/lib/pagination.test.ts`, `src/lib/db/items.test.ts`, and `src/lib/db/collections.test.ts` and verified with `npm test` (219 passing tests), `npm run lint`, and `npm run build`.

- **Settings Page (2026-12-12)**
  - Created protected `/settings` route (`src/app/settings/page.tsx`) with persistent dashboard navigation shell layout (`src/app/settings/layout.tsx`) and `AccountActionsCard` Server Component (`src/components/settings/account-actions-card.tsx`).
  - Added `/settings` route protection in `src/proxy.ts` and enforced server-side auth redirects via `requireAuthenticatedUserId("/settings")` in both layout and page.
  - Moved Account Actions (Password / `ChangePasswordDialog` or GitHub Managed badge, and Delete Account / `DeleteAccountDialog`) from `src/components/profile/profile-card.tsx` to `/settings`, retaining identity details, usage stats, Sign Out, and an Account Settings link on `/profile` with updated metadata/subtitle.
  - Added **Settings** link to the user icon dropdown in both expanded and collapsed sidebar modes and updated the collapsed gear icon link from `/profile` to `/settings` (`src/components/dashboard/sidebar-content.tsx`).
  - Verified with `npm test` (219 passing tests), `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

- **Editor Preferences Settings (2026-12-15)**
  - Added `editorPreferences Json?` to `User` in `prisma/schema.prisma` and applied Prisma migration `20261215051908_add_editor_preferences`.
  - Created Zod validation schema and `normalizeEditorPreferences` helper (`src/lib/validations/editor-preferences.ts`), request-cached DB helper (`src/lib/db/preferences.ts`), and authenticated `updateEditorPreferences` server action (`src/actions/preferences.ts`).
  - Built `EditorPreferencesProvider` and `useEditorPreferences` (`src/components/settings/editor-preferences-context.tsx`) with optimistic updates, rollback on error, and Sonner toast feedback, wired into all authenticated layouts (`dashboard`, `items`, `collections`, `profile`, `settings`).
  - Built `EditorPreferencesCard` (`src/components/settings/editor-preferences-card.tsx`) on `/settings` with auto-saving Font Size, Tab Size, Theme (`vs-dark`, `monokai`, `github-dark`), Word Wrap, and Minimap controls, and updated `CodeEditor` (`src/components/ui/code-editor.tsx`) to apply user preferences and custom Monaco themes.
  - Verified with `npm test` (233 passing tests), `npx tsc --noEmit`, `npm run lint`, and `npm run build`.

- **Favorite Toggle (Drawer, Collection Page & Cards) (2026-12-15)**
  - Added `toggleCollectionFavorite` DB helper (`src/lib/db/collections.ts`) and authenticated server action (`src/actions/collections.ts`) with ownership checks and route revalidation, and updated `toggleItemFavorite` (`src/actions/items.ts`) to also revalidate `/collections`.
  - Replaced the disabled favorite placeholder in `CollectionDetailActions` (`src/components/collections/collection-detail-actions.tsx`) on `/collections/[id]` with an interactive favorite toggle using `React.useOptimistic` and `React.useTransition`.
  - Added one-click favorite star toggle buttons (and enabled the Favorite dropdown action on `CollectionCard`) with `stopPropagation`/`preventDefault` across `CollectionCard` (`src/components/dashboard/collection-card.tsx`), `ItemCard` (`src/components/dashboard/item-card.tsx`), `ImageThumbnailCard` (`src/components/items/image-thumbnail-card.tsx`), and `FileListItem` (`src/components/items/file-list-item.tsx`), and added `aria-pressed` to `ItemDrawer` (`src/components/items/item-drawer.tsx`).
  - Added Vitest unit tests in `src/actions/collections.test.ts` and `src/lib/db/collections.test.ts` and verified with `npm test` (242 passing tests), `npm run lint`, `tsc --noEmit`, and `npm run build`.

- **Favorites Page & Client-Side Sorting (2026-12-15)**
  - Created protected `/favorites` route (`src/app/favorites/page.tsx`, `src/app/favorites/layout.tsx`, `src/app/favorites/loading.tsx`) fetching favorited items (`getFavoriteItems` in `src/lib/db/items.ts`) and favorited collections (`getFavoriteCollections` in `src/lib/db/collections.ts`) concurrently in a React Server Component.
  - Built pure client-side sorting utilities (`sortFavoriteItems`, `sortFavoriteCollections`, `getDefaultSortDirection`, `getDefaultCollectionSortDirection`) in `src/lib/favorites-sort.ts` supporting sorting by **Date**, **Name**, and **Item Type** (for items) or **Items** count (for collections), plus direction toggling.
  - Built `FavoritesList` (`src/components/favorites/favorites-list.tsx`) rendering separate sortable **Collections** and **Items** sections with `CollectionCard` and `ItemCard` components and empty state handling.
  - Added a **Favorites** navigation link in both collapsed and expanded sidebar modes (`src/components/dashboard/sidebar-content.tsx`).
  - Added Vitest unit tests in `src/lib/favorites-sort.test.ts`, `src/lib/db/items.test.ts`, and `src/lib/db/collections.test.ts`, and verified with `npm test` (255 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **Pinned Items (2026-12-15)**
  - Verified `toggleItemPin` server action (`src/actions/items.ts`) with auth/ownership checks and route revalidation, and `ItemDrawer` (`src/components/items/item-drawer.tsx`) Pin button with optimistic updates, toast notifications, `aria-pressed` / dynamic `aria-label`, and sky-blue active styling (`text-sky-400` / `fill-sky-400`).
  - Updated `getItemsByType`, `getItemsByTypePaginated`, and `getFavoriteItems` in `src/lib/db/items.ts` to sort pinned items first (`[{ isPinned: "desc" }, { createdAt: "desc" }]`), keeping `ItemCard` pin icon as a static indicator.
  - Added/updated Vitest unit tests in `src/actions/items.test.ts` and `src/lib/db/items.test.ts`, and verified with `npm run lint`, `npm test` (256 passing tests), and `npm run build`.

- **Homepage Mockup (2026-12-17)**
  - Built static marketing homepage prototype in `prototypes/homepage/` (`index.html`, `styles.css`, `script.js`) per `context/features/homepage-mockup-spec.md`.
  - Implemented fixed navbar with scroll opacity, hero "chaos to order" visual with 8 `requestAnimationFrame`-animated icons (drift, wall bounce, rotation/scale pulse, gentle cursor repulsion, and Pause/Play control), pulsing transform arrow, and DevStash dashboard preview.
  - Implemented 6-card Features grid using item type accent colors, 2-column AI section with "AI Generated Tags" editor demo, Free vs Pro Pricing section with Monthly/Yearly (\$72) switch, CTA, Footer, and mobile-responsive layouts without horizontal overflow.
  - Verified with `npm test` (256 passing tests), `npm run lint`, and `npm run build`.

- **DevStash Homepage (2026-12-17)**
  - Replaced the temporary `/dashboard` redirect in `src/app/page.tsx` with the Next.js 16 App Router marketing homepage ported from `prototypes/homepage/` and wired to `auth()` (`isAuthenticated = !!session?.user`) for auth-aware CTAs and navigation.
  - Built Server Components (`HeroSection`, `DashboardPreview`, `FeaturesSection`, `AiSection`, `CtaSection`, `HomepageFooter`) and Client Components (`HomepageNavbar` with ShadCN `Sheet` drawer, `ChaosArena` with `requestAnimationFrame` physics and pointer repulsion, `PricingSection` with Monthly/Yearly billing toggle, `ScrollReveal` with `IntersectionObserver`) under `src/components/homepage/` backed by typed data configs (`homepage-data.ts`) and shared helpers (`homepage-shared.tsx`).
  - Verified with `npm run lint`, `npx tsc --noEmit`, and `npm run build`.

- **Responsive Dashboard Navbar (2026-12-17)**
  - Replaced the cramped mobile search `<Input>` in `src/components/dashboard/top-bar.tsx` with an icon-only `Search` button (`sm:hidden`, `aria-label="Search items and collections"`) that opens `CommandPalette`, keeping the full search `<Input>` for `sm:` (`640px+`).
  - Made `"New Collection"` icon-only below `lg:` (`hidden lg:inline`), hid the `⌘K` shortcut badge below `lg:` (`hidden lg:block`), adjusted search input right padding (`pr-3 lg:pr-12`), and replaced non-standard `xs:` classes on `"New Item"` with `hidden sm:inline` / `sm:hidden`.
  - Verified responsive layouts at `375×812`, `768×1024`, and `1280×800` via Playwright MCP, and passed `npm test` (256 tests), `npm run lint`, and `npx tsc --noEmit`.

- **Homepage & Dashboard UI/UX Review Fixes (2026-12-17)**
  - Added pairwise AABB collision separation (`separateNodes`) to `ChaosArena` (`src/components/homepage/chaos-arena.tsx`), wrapped the clipped `rate-limit.ts` line in `AiSection` (`src/components/homepage/ai-section.tsx`), fixed skipped heading levels in `DashboardPreview` and `HomepageFooter`, and replaced placeholder footer links with real routes/anchors (`src/components/homepage/homepage-data.ts`, `src/components/homepage/homepage-footer.tsx`).
  - Improved `ItemCard` (`src/components/dashboard/item-card.tsx`) and `CollectionCard` (`src/components/dashboard/collection-card.tsx`) accessibility and layout: added a stretched `<button>` for keyboard card activation, kept pin icons inline on truncated titles, visually separated language badges from `#tag` pills, increased icon/header/sidebar tap targets to `44x44px` (`top-bar.tsx`, `sidebar-content.tsx`), and removed the unused `"View all items"` link in `RecentItemsSection` (`src/components/dashboard/recent-items-section.tsx`).
  - Verified with `npm test` (256 passing tests), `npx tsc --noEmit`, and `npm run lint`.

- **Add Homepage Top Nav to Sign In and Sign Up Pages (2026-12-17)**
  - Updated `HomepageNavbar` (`src/components/homepage/homepage-navbar.tsx`) to make `isAuthenticated` optional (default `false`) and resolve `#` anchor links to `/#...` via Next.js `Link` so navigation works from `/sign-in` and `/register`.
  - Integrated `HomepageNavbar` into `src/app/sign-in/page.tsx` and `src/app/register/page.tsx` with `pt-24 pb-8` spacing to prevent overlap with the fixed header, and removed the duplicate `DevStashLogo` from `SignInForm` (`src/components/auth/sign-in-form.tsx`), `RegisterForm` (`src/components/auth/register-form.tsx`), and their loading skeletons.
  - Verified with `npm run lint`, `npm test` (256 passing tests), and `npm run build`.

- **Stripe Integration Phase 1 - Core Infrastructure (2026-12-24)**
  - Installed `stripe` (`^23.4.0`) in `package.json` and verified Stripe environment variables in `.env` and `.env.example`.
  - Created `src/lib/stripe.ts` with lazy-initialized `getStripe()` singleton, `BillingInterval`, `getStripePriceId(interval)`, and `getAppBaseUrl()`.
  - Created `src/lib/usage-limits.ts` enforcing Free tier limits (`FREE_TIER_LIMITS`: 50 items max, 3 collections max, Pro-only `file` & `image` via `isProType`) with `getUserProStatus`, `canCreateItem`, and `canCreateCollection`.
  - Updated `src/types/next-auth.d.ts` (`Session["user"].isPro`, `JWT.isPro`) and `src/auth.ts` (`callbacks.jwt` and `callbacks.session` syncing `isPro` from Prisma on every JWT validation while keeping `src/auth.config.ts` Prisma-free).
  - Added 11 Vitest unit tests in `src/lib/usage-limits.test.ts` and verified with `npm test` (267 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npm run build`.

- **Stripe Integration Phase 2 - Integration & UI (2026-12-24)**
  - Created Stripe API routes: `POST /api/stripe/checkout` (`src/app/api/stripe/checkout/route.ts`), `POST /api/stripe/portal` (`src/app/api/stripe/portal/route.ts`), and `POST /api/webhooks/stripe` (`src/app/api/webhooks/stripe/route.ts`) handling `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, and `invoice.payment_failed`.
  - Enforced Free/Pro tier gating in `createItem` (`src/actions/items.ts`), `POST /api/collections` (`src/app/api/collections/route.ts`), and `POST /api/upload` (`src/app/api/upload/route.ts`) while keeping `GET /api/download` accessible for downgraded users, and added gating unit tests in `src/actions/items.test.ts`.
  - Built `<SubscriptionCard />` (`src/components/settings/subscription-card.tsx`) with tier badge, Free usage progress bars, Monthly (\$8/mo) / Yearly (\$72/yr) toggle, Upgrade/Manage Billing actions, and `?checkout=success|canceled` toast feedback, integrated into `src/app/settings/page.tsx`.
  - Verified with `npm test` (19 files, 269 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **Pro Upgrade Gate for Files & Images + Demo Seed Trim (2026-12-24)**
  - Updated `prisma/seed.ts` to seed only 3 collections (`React Patterns`, `AI Workflows`, `DevOps`) and 10 items for the free demo user (`demo@devstash.io`), and ran `npm run db:clean-users` + `npx tsx prisma/seed.ts`.
  - Added Pro gating in `src/app/items/[type]/page.tsx` using `isProType` and `getUserProStatus` so free users visiting `/items/files` or `/items/images` see `<ProUpgradeView />`.
  - Built responsive `<ProUpgradeView />` (`src/components/items/pro-upgrade-view.tsx`) with Free vs Pro comparison table, Monthly (\$8/mo) / Yearly (\$72/yr) billing toggle, and Stripe checkout CTA.
  - Verified with `npm test`, `npm run lint`, and `npm run build`.

- **Upgrade Page & Header Upgrade Button (2026-12-25)**
  - Added a subtle `ghost` variant **Upgrade** button (`/upgrade`) in `TopBar` (`src/components/dashboard/top-bar.tsx`) for free users (`!isPro`), hidden for Pro users, and passed `isPro` across all authenticated layouts (`dashboard`, `items`, `collections`, `favorites`, `profile`, `settings`, `upgrade`).
  - Created authenticated `/upgrade` route (`src/app/upgrade/layout.tsx`, `src/app/upgrade/page.tsx`) protected in `src/proxy.ts` and via `requireAuthenticatedUserId("/upgrade")`.
  - Built `<UpgradeView />` (`src/components/upgrade/upgrade-view.tsx`) displaying Free vs. Pro features (`FREE_PLAN_FEATURES`, `PRO_PLAN_FEATURES`), a responsive single-row **Monthly · $8/mo** / **Yearly · $72/yr** selector, Stripe Checkout trigger (`POST /api/stripe/checkout`), and active Pro handling.
  - Verified with `npm test` (19 files, 269 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **AI Auto-Tagging (2026-12-26)**
  - Installed `@openrouter/sdk` and created lazy singleton `getOpenRouterClient()` (`src/lib/ai/openrouter.ts`) with `AI_MODEL_ID = "google/gemma-4-26b-a4b-it:free"` and `AI_FALLBACK_MODEL_ID = "openrouter/free"`.
  - Added `"ai-action"` rate limit (`20` req/hr) in `src/lib/rate-limit.ts`, `canUseAiFeature(userId)` Pro-only helper in `src/lib/usage-limits.ts`, and Zod schemas in `src/lib/validations/ai.ts`.
  - Created `generateAutoTags` server action (`src/actions/ai.ts`) with auth (`getAuthenticatedUserId`), Pro gating, Zod validation, per-user rate limiting, 2,000-char content truncation, XML prompt delimiters, markdown fence stripping, flexible JSON parsing (`{"tags": [...]}` or `[...]`), lowercase/trim normalization, and 429/error handling.
  - Built reusable `<AiTagSuggestions />` (`src/components/items/ai-tag-suggestions.tsx`) with `Sparkles` `ghost` button, accept (`Check`) / reject (`X`) badge controls, duplicate-safe tag appending, `sonner` toast error handling, and Pro-only visibility, integrated into `CreateItemDialog` and `ItemDrawer` edit mode across all authenticated layouts.
  - Added Vitest unit tests in `src/actions/ai.test.ts` and `src/lib/usage-limits.test.ts` and verified with `npm test` (20 files, 280 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **AI Description Generation (2026-12-27)**
  - Added `generateItemDescriptionSchema` and `aiDescriptionResponseSchema` in `src/lib/validations/ai.ts` accepting unsaved form fields (`title`, `content`, `url`, `language`, `fileName`, `type`) across all 7 item types (`snippet`, `prompt`, `command`, `note`, `link`, `file`, `image`).
  - Implemented `generateItemDescription` server action in `src/actions/ai.ts` with NextAuth authentication, Pro gating (`canUseAiFeature`), Zod validation, per-user `"ai-action"` rate limiting, content truncation, and OpenRouter chat completion returning a concise 1–2 sentence summary.
  - Built reusable `<AiDescriptionButton />` (`src/components/items/ai-description-button.tsx`) and integrated it into the 3-row `Textarea` description fields of both `CreateItemDialog` (`src/components/items/create-item-dialog.tsx`) and `ItemDrawer` edit mode (`src/components/items/item-drawer.tsx`).
  - Added 9 Vitest unit tests in `src/actions/ai.test.ts` and verified with `npm test` (20 files, 289 passing tests), `npm run lint`, and `npx next build --webpack`.

- **AI Explain Code (2026-12-27)**
  - Added `explainCodeSchema` (`src/lib/validations/ai.ts`) and `explainCode` server action (`src/actions/ai.ts`) with NextAuth authentication, Pro gating (`canUseAiFeature`), Zod validation, per-user `"ai-action"` rate limiting, content truncation, and OpenRouter markdown explanation generation.
  - Extracted shared `<MarkdownContent />` (`src/components/ui/markdown-content.tsx`) from `<MarkdownEditor />` (`src/components/ui/markdown-editor.tsx`) and updated `<CodeEditor />` (`src/components/ui/code-editor.tsx`) with the **Explain** button (`Sparkles` / `Loader2` / `Crown` + Pro tooltip), **Code** / **Explain** header tabs, inline markdown rendering, and `toast` error handling.
  - Wired `enableExplain`, `isPro`, `explainItemType`, and `explainItemTitle` in `ItemDrawer` (`src/components/items/item-drawer.tsx`) read view for `snippet` and `command` items only.
  - Added 8 Vitest unit tests in `src/actions/ai.test.ts` and verified with `npm test` (20 files, 297 passing tests), `npx tsc --noEmit`, `npm run lint`, and `npx next build --webpack`.

- **Prompt Optimization (2026-12-27)**
  - Added `optimizePromptSchema` and `aiOptimizePromptResponseSchema` (`src/lib/validations/ai.ts`) along with the `optimizePrompt` server action (`src/actions/ai.ts`) enforcing NextAuth authentication, Pro gating (`canUseAiFeature`), Zod validation, per-user `"ai-action"` rate limiting, content truncation, and structured JSON evaluation (`needsRefinement`, `summary`, `optimizedPrompt`).
  - Updated `<MarkdownEditor />` (`src/components/ui/markdown-editor.tsx`) with an **Optimize** header button (`Sparkles` / `Loader2` / `Crown` + Pro tooltip), an **Optimize** preview tab showing the improvement summary, and **Use Updated Prompt** / **Keep Original** confirmation controls.
  - Wired `enableOptimize`, `isPro`, `optimizeItemTitle`, and `onApplyOptimizedPrompt` exclusively for `prompt` items in `ItemDrawer` (`src/components/items/item-drawer.tsx`, persisting via `updateItem` in view mode and updating draft state in edit mode) and `CreateItemDialog` (`src/components/items/create-item-dialog.tsx`).
  - Added 9 Vitest unit tests in `src/actions/ai.test.ts` and verified with `npm test` (20 files, 306 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **UI Layout Audit & Fixes (2026-12-28)**
  - Extracted shared `<GitHubOAuthButton />` (`src/components/auth/github-oauth-button.tsx`) and added GitHub OAuth sign-up + email divider to `/register` (`src/components/auth/register-form.tsx`) while reusing it in `src/components/auth/sign-in-form.tsx`.
  - Unified `/forgot-password` (`src/app/forgot-password/page.tsx`, `src/components/auth/forgot-password-form.tsx`) with `HomepageNavbar` and consistent card header layout matching `/sign-in` and `/register`.
  - Fixed `ScrollReveal` (`src/components/homepage/scroll-reveal.tsx`) with viewport-entry/scroll fallback (`threshold: 0`, `rootMargin: "0px 0px 40px 0px"`) so `#cta` reliably reveals on scroll, and constrained mobile code block overflow in `src/components/homepage/ai-section.tsx`.
  - Increased tap/click target heights (`>= 32px`) across homepage navbar links (`src/components/homepage/homepage-navbar.tsx`), footer links (`src/components/homepage/homepage-footer.tsx`), pricing billing toggle (`src/components/homepage/pricing-section.tsx`), and inline auth links.
  - Added `suppressHydrationWarning` to `InputPrimitive` (`src/components/ui/input.tsx`) and dark-mode `-webkit-autofill` rules in `src/app/globals.css`.
  - Verified with `npm test` (20 files, 306 passing tests), `npm run lint`, `npx tsc --noEmit`, and live Playwright re-verification on desktop (`1440×900`) and mobile (`375×812`).

- **Server Actions Refactoring & Shared Helpers (2026-12-28)**
  - Created `refactor-scanner` subagent (`.agents/agents/refactor-scanner/agent.md`) to scan target folders (`actions`, `components`, `lib`, `api`, `hooks`, `all`) for duplicate code and refactoring opportunities.
  - Consolidated `ActionResult<T>` into `src/types/action.ts` and re-exported it from `src/lib/validations/item.ts` and `src/lib/validations/collection.ts` for backward compatibility.
  - Created shared server action helpers `validateInput()` and `safeRevalidatePaths()` in `src/lib/actions.ts` with unit tests in `src/lib/actions.test.ts`.
  - Extracted shared AI server action pipeline `runAiAction()` and `stripMarkdownFences()` into `src/lib/ai/action-helper.ts` and refactored `generateAutoTags`, `generateItemDescription`, `explainCode`, and `optimizePrompt` in `src/actions/ai.ts`.
  - Replaced inline auth/session lookups in `src/actions/items.ts` and `resolveSessionUserId()` in `src/actions/collections.ts` with `getAuthenticatedUserId()` (`src/lib/auth.ts`), and extracted `toggleItemFlag()` to unify `toggleItemFavorite` and `toggleItemPin`.
  - Updated `src/actions/preferences.ts` to use `validateInput()` and `safeRevalidatePaths()`.
  - Verified with `npm test` (21 files, 311 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

- **Components Refactoring & Shared UI Hooks (2026-12-28)**
  - Extracted `useItemCardActions` (`src/hooks/use-item-card-actions.ts`), `useOptimisticFavorite` (`src/hooks/use-optimistic-favorite.ts`), `useCopyToClipboard` (`src/hooks/use-copy-to-clipboard.ts`), `useStripeCheckout` (`src/hooks/use-stripe-checkout.ts`), and `useResendVerification` (`src/hooks/use-resend-verification.ts`).
  - Created shared item/dialog/editor/billing/auth components: `<ItemFavoriteButton />` & `<ItemActionsMenu />` (`src/components/items/item-actions.tsx`), `<ConfirmDeleteDialog />` (`src/components/ui/confirm-delete-dialog.tsx`), `<CollectionFormDialog />` (`src/components/collections/collection-form-dialog.tsx`), `<BillingIntervalToggle />` (`src/components/billing/billing-interval-toggle.tsx`), `<EditorWindowHeader />`, `<ProAiActionButton />`, & `<EditorCopyButton />` (`src/components/ui/editor-header.tsx`), and `<AuthAlert />` & `<CheckInboxCard />` (`src/components/auth/auth-alert.tsx`, `src/components/auth/check-inbox-card.tsx`).
  - Added `parseTagsInput()` and `formatShortDate()` to `src/lib/item-utils.ts` with unit tests in `src/lib/item-utils.test.ts` and updated item cards, dialogs, editors, billing views, and auth forms to use the shared primitives.
  - Verified with `npm test` (21 files, 315 passing tests), `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.
