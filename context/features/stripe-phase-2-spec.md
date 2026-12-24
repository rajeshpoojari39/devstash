# Stripe Integration Phase 2 - Integration & UI

## Overview

Wire up Stripe Checkout, Customer Billing Portal, and Stripe Webhooks, enforce Free/Pro feature gating across server actions and API routes, and add the Subscription & Billing UI to `/settings`. End-to-end verification of this phase requires the Stripe CLI for local webhook forwarding.

> Prerequisite: [stripe-phase-1-spec.md](file:///c:/Rajesh%20Files/Personal%20Project/devstash/context/features/stripe-phase-1-spec.md)  
> Reference: [docs/stripe-integration-plan.md](file:///c:/Rajesh%20Files/Personal%20Project/devstash/docs/stripe-integration-plan.md)

## Requirements

- **Stripe Checkout (`POST /api/stripe/checkout`)**:
  - Authenticate user via `getAuthenticatedUserId()`.
  - Validate `{ interval: "monthly" | "yearly" }` with Zod.
  - Reject users who are already `isPro`.
  - Create a Stripe Checkout Session in `"subscription"` mode with `allow_promotion_codes: true`, `client_reference_id`, `metadata.userId`, and existing `stripeCustomerId` (or `customer_email`).
  - Redirect URLs: `${baseUrl}/settings?checkout=success` and `${baseUrl}/settings?checkout=canceled`.
- **Stripe Customer Portal (`POST /api/stripe/portal`)**:
  - Authenticate user and require `user.stripeCustomerId`.
  - Create a Stripe Billing Portal session returning to `${baseUrl}/settings`.
- **Stripe Webhook (`POST /api/webhooks/stripe`)**:
  - Read raw body via `await request.text()` and verify `stripe-signature` using `STRIPE_WEBHOOK_SECRET`.
  - Handle `checkout.session.completed`: set `isPro: true`, `stripeCustomerId`, `stripeSubscriptionId`.
  - Handle `customer.subscription.updated`: sync `isPro` (`active` / `trialing` → `true`, otherwise `false`) and `stripeSubscriptionId`.
  - Handle `customer.subscription.deleted`: set `isPro: false`, `stripeSubscriptionId: null`.
  - Handle `invoice.payment_failed`: log warning for observability.
- **Feature Gating**:
  - **Item Creation (`src/actions/items.ts`)**: Call `canCreateItem(userId, validatedData.type)` before `createItemInDb`; return `{ success: false, error: reason }` when disallowed.
  - **Collection Creation (`src/app/api/collections/route.ts`)**: Call `canCreateCollection(userId)` in `POST` before `createCollection`; return `403` with `{ error: reason, code: "PRO_REQUIRED" }` when disallowed.
  - **File Uploads (`src/app/api/upload/route.ts`)**: Check `getUserProStatus(targetUserId)` after auth; return `403` when `!isPro`. Keep `GET /api/download` accessible so downgraded users can still access previously uploaded files.
- **Settings Subscription UI**:
  - Create `src/components/settings/subscription-card.tsx` showing current tier (`Free` / `Pro`), usage progress for Free users (`items / 50`, `collections / 3`), Monthly (\$8/mo) / Yearly (\$72/yr) toggle, **Upgrade to Pro** button, and **Manage Billing** button.
  - Display toast feedback on `?checkout=success` and `?checkout=canceled`.
  - Integrate `<SubscriptionCard />` into `src/app/settings/page.tsx`.

## Files to Create

1. `src/app/api/stripe/checkout/route.ts` — Checkout session route handler.
2. `src/app/api/stripe/portal/route.ts` — Customer portal route handler.
3. `src/app/api/webhooks/stripe/route.ts` — Webhook event handler.
4. `src/components/settings/subscription-card.tsx` — Settings subscription & billing card.

## Files to Modify

1. `src/actions/items.ts` — Enforce `canCreateItem()` in `createItem`.
2. `src/actions/items.test.ts` — Add unit tests for Free tier item limit and Pro-only `file`/`image` blocking.
3. `src/app/api/collections/route.ts` — Enforce `canCreateCollection()` in `POST`.
4. `src/app/api/upload/route.ts` — Enforce `getUserProStatus()` in `POST`.
5. `src/app/settings/page.tsx` — Render `<SubscriptionCard />` with `isPro` and `stats` (`totalItems`, `totalCollections`).

## Stripe Dashboard & CLI Setup

1. Create **DevStash Pro** product in Stripe Test Mode with two recurring prices: **\$8.00/month** (`STRIPE_PRICE_ID_MONTHLY`) and **\$72.00/year** (`STRIPE_PRICE_ID_YEARLY`).
2. Configure the Stripe Customer Portal (enable plan switching, cancellation, and payment method updates).
3. Run local webhook forwarding:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the `whsec_...` secret into `.env` as `STRIPE_WEBHOOK_SECRET`.

## Testing Checklist

1. **Automated Checks**:
   - `npm test` (including updated `src/actions/items.test.ts` gating tests)
   - `npm run lint`
   - `npm run build`
2. **Stripe CLI End-to-End**:
   - Upgrade from `/settings` (Monthly and Yearly) using Stripe test card `4242 4242 4242 4242`.
   - Verify `checkout.session.completed` sets `isPro: true` in Neon `development` DB and `/settings` + `/profile` reflect **PRO** after reload.
   - Open **Manage Billing**, cancel subscription, and verify `customer.subscription.deleted` / `updated` resets `isPro: false`.
3. **Feature Gating**:
   - Free user blocked at 50 items, 3 collections, and `file`/`image` uploads (`403` on `/api/upload` and `/api/collections`).
   - Free user can still download existing files via `/api/download`.
