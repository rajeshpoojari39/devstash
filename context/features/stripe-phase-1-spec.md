# Stripe Integration Phase 1 - Core Infrastructure

## Overview

Establish the foundational Stripe client, centralized Free/Pro usage limits and entitlement helpers, NextAuth v5 `isPro` session synchronization, and Vitest unit tests for the usage-limits module. This phase contains no UI or webhook endpoints and can be fully verified locally via unit tests and build checks.

> Reference: [docs/stripe-integration-plan.md](file:///c:/Rajesh%20Files/Personal%20Project/devstash/docs/stripe-integration-plan.md)

## Requirements

- Install the `stripe` npm package in `package.json`.
- Verify Stripe environment variables in `.env` (already templated in `.env.example`).
- Create a lazy-initialized Stripe client and price/URL helper module (`src/lib/stripe.ts`).
- Create a centralized usage-limits and entitlement module (`src/lib/usage-limits.ts`) enforcing Free tier limits:
  - **50 items** maximum
  - **3 collections** maximum
  - **File & Image** item types (`isProType`) restricted to Pro
- Update NextAuth v5 types (`src/types/next-auth.d.ts`) and callbacks (`src/auth.ts`) to sync `isPro` from Prisma on every JWT validation and expose `session.user.isPro`.
- Write comprehensive Vitest unit tests for `src/lib/usage-limits.ts` (`src/lib/usage-limits.test.ts`).

## Files to Create

1. **`src/lib/stripe.ts`**
   - `getStripe()`: Lazy-initialized `Stripe` singleton using `STRIPE_SECRET_KEY`.
   - `BillingInterval`: `"monthly" | "yearly"` type.
   - `getStripePriceId(interval)`: Resolves `STRIPE_PRICE_ID_MONTHLY` or `STRIPE_PRICE_ID_YEARLY` and throws a descriptive error if missing.
   - `getAppBaseUrl()`: Returns `process.env.NEXTAUTH_URL || "http://localhost:3000"`.

2. **`src/lib/usage-limits.ts`**
   - `FREE_TIER_LIMITS`: `{ MAX_ITEMS: 50, MAX_COLLECTIONS: 3 } as const`.
   - `EntitlementCheckResult`: `{ allowed: boolean; reason?: string }`.
   - `getUserProStatus(userId: string): Promise<boolean>`: Queries `prisma.user.findUnique` for `isPro`.
   - `canCreateItem(userId: string, itemTypeName: string): Promise<EntitlementCheckResult>`:
     - Allows all types and unlimited items when `isPro` is `true`.
     - Blocks `isProType(itemTypeName)` (`file`, `image`) for Free users.
     - Counts user items (`prisma.item.count`) and blocks when `count >= 50`.
   - `canCreateCollection(userId: string): Promise<EntitlementCheckResult>`:
     - Allows unlimited collections when `isPro` is `true`.
     - Counts user collections (`prisma.collection.count`) and blocks when `count >= 3`.

3. **`src/lib/usage-limits.test.ts`**
   - Mock `@/lib/prisma` using `vi.mock`.
   - Test `getUserProStatus` (Pro user, Free user, missing user).
   - Test `canCreateItem` (Pro user with `file`/`image` and `>= 50` items; Free user below 50 items; Free user at 50 items; Free user attempting `file` or `image`).
   - Test `canCreateCollection` (Pro user `>= 3` collections; Free user below 3; Free user at 3).

## Files to Modify

1. **`package.json`**
   - Add `stripe` dependency (`npm install stripe`).
2. **`src/types/next-auth.d.ts`**
   - Add `isPro: boolean` to `Session["user"]`.
   - Add `isPro?: boolean` to `JWT`.
3. **`src/auth.ts`**
   - Override `callbacks.jwt` and `callbacks.session` (spreading `authConfig.callbacks`) to query `prisma.user.findUnique({ where: { id: userId }, select: { isPro: true } })` on every JWT validation and attach `session.user.isPro`.

## Key Gotchas

- **Keep `src/auth.config.ts` Prisma-free**: `src/proxy.ts` imports `src/auth.config.ts`. Do **not** import `prisma` in `auth.config.ts`; place the DB-backed `jwt` callback in `src/auth.ts`.
- **No `trigger === "update"`**: Always sync `isPro` from the database in `jwt()` so out-of-band webhook updates are picked up on page reload without requiring `SessionProvider` or `useSession().update()`.
- **No Prisma migration needed**: `User.isPro`, `User.stripeCustomerId`, and `User.stripeSubscriptionId` already exist in `prisma/schema.prisma`.

## Environment Variables

```env
STRIPE_SECRET_KEY=""
STRIPE_PUBLISHABLE_KEY=""
STRIPE_WEBHOOK_SECRET=""
STRIPE_PRICE_ID_MONTHLY=""
STRIPE_PRICE_ID_YEARLY=""
```

## Verification

1. Run `npm test` — all unit tests including `src/lib/usage-limits.test.ts` pass.
2. Run `npm run lint` — zero ESLint errors or warnings.
3. Run `npm run build` — production Next.js build succeeds cleanly.
