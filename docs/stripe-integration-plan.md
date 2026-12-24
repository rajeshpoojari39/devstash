# DevStash Pro — Stripe Subscription Integration Plan

> Comprehensive architecture analysis and step-by-step implementation plan for integrating **Stripe Subscriptions** into DevStash (**\$8/month** monthly, **\$72/year** annual).

---

## 1. Current State Analysis

### 1.1 Database Schema (`User` Model)

The Prisma schema ([prisma/schema.prisma](file:///c:/Rajesh%20Files/Personal%20Project/devstash/prisma/schema.prisma#L15-L37)) already includes the core Stripe and subscription fields on `User`:

| Field | Type | Constraints | Purpose |
| :--- | :--- | :--- | :--- |
| `isPro` | `Boolean` | `@default(false)` | Feature-gating flag for Pro tier |
| `stripeCustomerId` | `String?` | `@unique` | Stripe Customer ID (`cus_...`) |
| `stripeSubscriptionId` | `String?` | `@unique` | Active Stripe Subscription ID (`sub_...`) |

**Assessment:** No immediate Prisma migration is required to support basic Pro subscription status, checkout, or the Customer Portal. If future requirements call for displaying renewal dates, cancellation-at-period-end banners, or past-due warnings in Settings, optional fields (`stripePriceId`, `stripeCurrentPeriodEnd`, `stripeSubscriptionStatus`) can be added in a later migration.

### 1.2 NextAuth v5 Configuration & Session Handling

Authentication is split across two files to keep `proxy.ts` lightweight:

- **[src/auth.config.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/auth.config.ts)**: Defines `pages`, providers (GitHub + Credentials stub), and `callbacks` (`jwt`, `session`, `authorized`). Currently `jwt` only stores `token.id = user.id` and `session` copies `token.id` to `session.user.id`.
- **[src/auth.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/auth.ts)**: Spreads `authConfig`, attaches `PrismaAdapter(prisma)`, configures `session: { strategy: "jwt" }`, and implements `Credentials.authorize()`.
- **[src/types/next-auth.d.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/types/next-auth.d.ts)**: Extends `Session["user"]` with `id: string`, `User` with `id?: string`, and `JWT` with `id?: string`. Neither `isPro` nor `stripeCustomerId` is currently exposed on `Session` or `JWT`.
- **[src/proxy.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/proxy.ts)**: Imports `authConfig` directly for route protection on `/dashboard`, `/profile`, `/settings`, `/items`, and `/collections`.
- **[src/app/layout.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/layout.tsx)**: Does **not** wrap the app in `<SessionProvider>`. Client components rely on server-passed props (e.g., `SidebarUser.isPro`) rather than `useSession()`.

#### Critical Architectural Detail: Where to Put the `jwt` Callback

Because [src/proxy.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/proxy.ts) imports [src/auth.config.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/auth.config.ts), importing `prisma` inside `auth.config.ts` would couple Prisma to the proxy layer. Instead, override `callbacks` in [src/auth.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/auth.ts) (which already imports `prisma`), while keeping `auth.config.ts` Prisma-free.

#### Session Sync Strategy (Webhook → Client)

NextAuth v5's `trigger === "update"` pattern requires a client-side `useSession().update()` call and does not reliably reflect out-of-band database updates made by a Stripe webhook. Instead, sync `isPro` from Prisma inside the `jwt` callback on every session validation:

```typescript
callbacks: {
  ...authConfig.callbacks,
  async jwt({ token, user }) {
    if (user?.id) {
      token.id = user.id;
    }

    const userId = (token.id as string | undefined) ?? token.sub;
    if (userId) {
      const dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { isPro: true },
      });
      token.isPro = dbUser?.isPro ?? false;
    }

    return token;
  },
  session({ session, token }) {
    if (session.user) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      session.user.isPro = Boolean(token.isPro);
    }
    return session;
  },
}
```

With this in place, a standard redirect/page reload after Stripe Checkout or Portal changes immediately reflects the updated `isPro` value in `auth()` and all Server Components.

### 1.3 How User Data Is Accessed

- **Server Components & Pages**: Use `auth()` (e.g., [src/app/dashboard/page.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/dashboard/page.tsx), [src/app/profile/page.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/profile/page.tsx)) or `requireAuthenticatedUserId()` from [src/lib/auth.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/auth.ts) (e.g., [src/app/settings/page.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/settings/page.tsx)).
- **API Routes**: Call `auth()` with an email-to-ID Prisma fallback (`if (!userId && session?.user?.email) ...`), as seen in [src/app/api/upload/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/upload/route.ts) and [src/app/api/collections/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/collections/route.ts).
- **Server Actions**: Call `auth()` with the same fallback, e.g., [src/actions/items.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/items.ts) and `resolveSessionUserId()` in [src/actions/collections.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/collections.ts).
- **DB Queries**:
  - `getSidebarUser()` in [src/lib/db/items.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/db/items.ts#L465-L483) already selects `isPro`.
  - `getProfilePageData()` in [src/lib/db/profile.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/db/profile.ts#L60-L160) already selects `isPro` and returns `totalItems` and `totalCollections`.

### 1.4 Existing Subscription & Payment Code

- **`stripe` npm package**: **Not installed** in [package.json](file:///c:/Rajesh%20Files/Personal%20Project/devstash/package.json). Must be added (`npm install stripe`).
- **Environment variables**: [.env.example](file:///c:/Rajesh%20Files/Personal%20Project/devstash/.env.example#L49-L56) already defines all five Stripe variables:
  - `STRIPE_SECRET_KEY`
  - `STRIPE_PUBLISHABLE_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `STRIPE_PRICE_ID_MONTHLY`
  - `STRIPE_PRICE_ID_YEARLY`
- **UI Pro Indicators**:
  - `isProType(name)` in [src/lib/item-utils.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/item-utils.ts#L101-L109) identifies `file`/`files` and `image`/`images` as Pro-only types.
  - `PRO` badges are already rendered in [src/components/dashboard/sidebar-content.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/dashboard/sidebar-content.tsx#L204-L211) and [src/components/items/items-list-header.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/items-list-header.tsx#L67-L74).
  - [src/components/profile/profile-card.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/profile/profile-card.tsx#L77-L91) displays `PRO` / `FREE` badges and `"DevStash Pro Tier"` / `"Standard Free Tier"`.
  - [src/components/homepage/pricing-section.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/homepage/pricing-section.tsx#L24-L25) renders Monthly (\$8/mo) and Yearly (\$72/yr) cards; when authenticated, the Pro CTA links to `/settings`.
  - [prisma/seed.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/prisma/seed.ts#L71) sets `isPro: false` for `demo@devstash.io`.

---

## 2. Feature Gating Analysis

Per [context/project-overview.md](file:///c:/Rajesh%20Files/Personal%20Project/devstash/context/project-overview.md#L522-L566), DevStash enforces the following tier limits:

| Capability | Free Tier | Pro Tier (\$8/mo or \$72/yr) |
| :--- | :--- | :--- |
| **Total Items** | 50 max | Unlimited |
| **Total Collections** | 3 max | Unlimited |
| **Text & Link Types** (`snippet`, `prompt`, `command`, `note`, `link`) | Allowed | Allowed |
| **File & Image Uploads** (`file`, `image` + `/api/upload`) | Blocked | Allowed |
| **AI Features** (auto-tag, explain, optimize) | Blocked | Allowed *(future)* |
| **Custom Item Types** | Blocked | Allowed *(future)* |
| **Data Export (JSON/ZIP)** | Blocked | Allowed *(future)* |

### 2.1 Centralizing Tier Limits

Create a dedicated helper module `src/lib/subscription.ts` containing `FREE_TIER_LIMITS` (`MAX_ITEMS = 50`, `MAX_COLLECTIONS = 3`) and pure/DB-backed gating helpers so limits are never duplicated across routes, actions, and UI components.

### 2.2 Item & Collection Count Enforcement

1. **Item Creation ([src/actions/items.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/items.ts#L25-L110))**:
   - Currently `createItem` validates with `createItemSchema`, resolves `userId`, and calls `createItemInDb(userId, ...)`.
   - **Add gating before `createItemInDb`**: Check `user.isPro`. If `!isPro`:
     - If `isProType(validatedData.type)` (`file` or `image`), return `{ success: false, error: "File and image uploads require DevStash Pro. Upgrade in Settings." }`.
     - Count user items (`prisma.item.count({ where: { userId } })`); if `count >= 50`, return `{ success: false, error: "Free tier limit reached (50 items). Upgrade to DevStash Pro for unlimited items." }`.
2. **Collection Creation ([src/app/api/collections/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/collections/route.ts#L64-L119))**:
   - Currently `POST /api/collections` validates with `createCollectionSchema` and calls `createCollection(userId, ...)`.
   - **Add gating before `createCollection`**: Check `user.isPro`. If `!isPro`, count collections (`prisma.collection.count({ where: { userId } })`); if `count >= 3`, return `403` with `{ error: "Free tier limit reached (3 collections). Upgrade to DevStash Pro for unlimited collections.", code: "PRO_REQUIRED" }`.
3. **File Uploads ([src/app/api/upload/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/upload/route.ts#L18-L44))**:
   - Currently `POST /api/upload` authenticates `targetUserId` and immediately rate-limits and uploads to R2.
   - **Add gating right after authentication**: Fetch `user.isPro`. If `!user?.isPro`, return `403` with `{ success: false, error: "File and image uploads require DevStash Pro." }`.
   - Note: `GET /api/download` ([src/app/api/download/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/download/route.ts)) should remain accessible to users who previously uploaded files and later downgraded, so they never lose access to their existing data.
4. **UI Feedback**:
   - [src/components/items/create-item-dialog.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/create-item-dialog.tsx) and [src/components/collections/create-collection-dialog.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/collections/create-collection-dialog.tsx) already display `errorMessage` and `toast.error(...)` from server action / API responses. Passing `isPro` (via layout/context or props) also allows disabling or badging `File` / `Image` options with an "Upgrade to Pro" prompt before submission.

### 2.3 Settings Page Structure

[src/app/settings/page.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/settings/page.tsx) renders:
1. Header (`Settings`)
2. `<EditorPreferencesCard />`
3. `<AccountActionsCard user={profileData.user} />`

**Plan:** Add a `<SubscriptionCard />` at the top of `SettingsPage` (above `EditorPreferencesCard`) showing:
- Current plan (`Free` vs `Pro`)
- Usage meters for Free users (`items / 50`, `collections / 3`)
- Monthly (\$8/mo) / Yearly (\$72/yr — Save 25%) toggle + **"Upgrade to Pro"** button for Free users (calls `POST /api/stripe/checkout`)
- **"Manage Billing"** button for Pro users (calls `POST /api/stripe/portal`)
- Success/canceled toast handling when returning from Stripe (`?checkout=success` or `?checkout=canceled`).

---

## 3. API & Webhook Patterns

### 3.1 Existing Conventions

- **Route Handlers**: Export `export const dynamic = "force-dynamic";`, authenticate via `auth()` with Prisma email fallback, validate JSON bodies with Zod, and return `NextResponse.json({ error: "..." }, { status })`.
- **Server Actions**: Return `ActionResult<T>` (`{ success: boolean; data?: T; error?: string }`), wrap in `try/catch`, and call `revalidatePath(...)` inside a `try/catch` for test safety.
- **Webhook Security**: Stripe webhooks **must** read the raw request body via `await request.text()` (never `request.json()`) and verify `stripe-signature` using `stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)`. Because [src/proxy.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/proxy.ts#L34-L45) excludes `/api/*` from its matcher, `/api/stripe/webhook` will not be intercepted by auth redirects.

### 3.2 Subscription Lifecycle Flow

```mermaid
sequenceDiagram
    participant U as User (Settings UI)
    participant API as /api/stripe/checkout
    participant S as Stripe Checkout
    participant WH as /api/stripe/webhook
    participant DB as Neon PostgreSQL (Prisma)

    U->>API: POST { billingInterval: "monthly" | "yearly" }
    API->>DB: Lookup user (email, stripeCustomerId)
    API->>S: stripe.checkout.sessions.create(...)
    S-->>API: session.url
    API-->>U: { url }
    U->>S: Redirect to Stripe Checkout
    S-->>U: Redirect to /settings?checkout=success
    S->>WH: POST checkout.session.completed
    WH->>DB: Update user (isPro: true, stripeCustomerId, stripeSubscriptionId)
    U->>U: Reload /settings -> jwt() syncs isPro from DB
```

---

## 4. Implementation Plan

### 4.1 Files to Create

#### 1. `src/lib/stripe.ts`
Lazy-initialized Stripe client singleton and price ID helpers.

```typescript
import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY environment variable is not set.");
    }
    stripeInstance = new Stripe(secretKey, {
      typescript: true,
    });
  }
  return stripeInstance;
}

export type BillingInterval = "monthly" | "yearly";

export function getStripePriceId(interval: BillingInterval): string {
  const priceId =
    interval === "yearly"
      ? process.env.STRIPE_PRICE_ID_YEARLY
      : process.env.STRIPE_PRICE_ID_MONTHLY;

  if (!priceId) {
    throw new Error(
      `Stripe price ID for '${interval}' billing is not configured.`,
    );
  }
  return priceId;
}

export function getAppBaseUrl(): string {
  return process.env.NEXTAUTH_URL || "http://localhost:3000";
}
```

#### 2. `src/lib/subscription.ts`
Centralized tier limits and entitlement checks (unit-testable with Vitest).

```typescript
import { prisma } from "@/lib/prisma";
import { isProType } from "@/lib/item-utils";

export const FREE_TIER_LIMITS = {
  MAX_ITEMS: 50,
  MAX_COLLECTIONS: 3,
} as const;

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
}

export async function getUserProStatus(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPro: true },
  });
  return user?.isPro ?? false;
}

export async function canCreateItem(
  userId: string,
  itemTypeName: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  if (isProType(itemTypeName)) {
    return {
      allowed: false,
      reason:
        "File and image uploads require DevStash Pro. Upgrade in Settings to unlock.",
    };
  }

  const itemCount = await prisma.item.count({
    where: { userId },
  });

  if (itemCount >= FREE_TIER_LIMITS.MAX_ITEMS) {
    return {
      allowed: false,
      reason: `Free tier limit reached (${FREE_TIER_LIMITS.MAX_ITEMS} items). Upgrade to DevStash Pro for unlimited items.`,
    };
  }

  return { allowed: true };
}

export async function canCreateCollection(
  userId: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  const collectionCount = await prisma.collection.count({
    where: { userId },
  });

  if (collectionCount >= FREE_TIER_LIMITS.MAX_COLLECTIONS) {
    return {
      allowed: false,
      reason: `Free tier limit reached (${FREE_TIER_LIMITS.MAX_COLLECTIONS} collections). Upgrade to DevStash Pro for unlimited collections.`,
    };
  }

  return { allowed: true };
}
```

#### 3. `src/app/api/stripe/checkout/route.ts`
Creates a Stripe Checkout Session for an authenticated user.

```typescript
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getAppBaseUrl, getStripe, getStripePriceId } from "@/lib/stripe";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  interval: z.enum(["monthly", "yearly"]),
});

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to upgrade." },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid billing interval." },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, isPro: true, stripeCustomerId: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.isPro) {
      return NextResponse.json(
        { error: "You already have an active Pro subscription." },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const priceId = getStripePriceId(parsed.data.interval);
    const baseUrl = getAppBaseUrl();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/settings?checkout=success`,
      cancel_url: `${baseUrl}/settings?checkout=canceled`,
      allow_promotion_codes: true,
      client_reference_id: user.id,
      metadata: { userId: user.id },
      ...(user.stripeCustomerId
        ? { customer: user.stripeCustomerId }
        : { customer_email: user.email }),
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error("Error creating Stripe checkout session:", error);
    return NextResponse.json(
      { error: "Failed to initiate checkout. Please try again." },
      { status: 500 },
    );
  }
}
```

#### 4. `src/app/api/stripe/portal/route.ts`
Creates a Stripe Customer Billing Portal session so Pro users can manage/cancel subscriptions or update payment methods.

```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getAppBaseUrl, getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { stripeCustomerId: true },
    });

    if (!user?.stripeCustomerId) {
      return NextResponse.json(
        { error: "No billing account found for this user." },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const baseUrl = getAppBaseUrl();

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${baseUrl}/settings`,
    });

    return NextResponse.json({ url: portalSession.url }, { status: 200 });
  } catch (error) {
    console.error("Error creating Stripe portal session:", error);
    return NextResponse.json(
      { error: "Failed to open billing portal. Please try again." },
      { status: 500 },
    );
  }
}
```

#### 5. `src/app/api/stripe/webhook/route.ts`
Handles Stripe subscription lifecycle events (`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`).

```typescript
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

const ACTIVE_STATUSES = new Set<Stripe.Subscription.Status>([
  "active",
  "trialing",
]);

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing Stripe webhook signature or secret." },
      { status: 400 },
    );
  }

  const rawBody = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId =
          session.metadata?.userId || session.client_reference_id || null;
        const customerId =
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id;
        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id;

        if (userId && customerId && subscriptionId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              isPro: true,
              stripeCustomerId: customerId,
              stripeSubscriptionId: subscriptionId,
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;
        const isPro = ACTIVE_STATUSES.has(subscription.status);

        await prisma.user.updateMany({
          where: { stripeCustomerId: customerId },
          data: {
            isPro,
            stripeSubscriptionId: subscription.id,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;

        await prisma.user.updateMany({
          where: { stripeCustomerId: customerId },
          data: {
            isPro: false,
            stripeSubscriptionId: null,
          },
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.warn(
          "Stripe invoice payment failed for customer:",
          invoice.customer,
        );
        break;
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Error processing Stripe webhook:", error);
    return NextResponse.json(
      { error: "Webhook handler failed." },
      { status: 500 },
    );
  }
}
```

#### 6. `src/components/settings/subscription-card.tsx`
Client component for `/settings` showing plan status, Free tier usage progress bars, Monthly/Yearly toggle, "Upgrade to Pro" button, and "Manage Billing" button.

#### 7. `src/lib/subscription.test.ts`
Vitest unit tests covering `canCreateItem`, `canCreateCollection`, and `getUserProStatus` (mocking `@/lib/prisma`).

---

### 4.2 Files to Modify

| File | Specific Changes |
| :--- | :--- |
| [package.json](file:///c:/Rajesh%20Files/Personal%20Project/devstash/package.json) | Install `stripe` dependency (`npm install stripe`). |
| [src/types/next-auth.d.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/types/next-auth.d.ts) | Add `isPro: boolean` to `Session["user"]` and `isPro?: boolean` to `JWT`. |
| [src/auth.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/auth.ts) | Override `callbacks.jwt` and `callbacks.session` to sync `isPro` from Prisma on every session validation and expose `session.user.isPro`. |
| [src/actions/items.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/items.ts) | Call `canCreateItem(userId, validatedData.type)` before `createItemInDb`; return `{ success: false, error: reason }` if disallowed. |
| [src/actions/items.test.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/items.test.ts) | Add unit test cases for Free tier 50-item limit and Pro-only `file`/`image` blocking. |
| [src/app/api/collections/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/collections/route.ts) | In `POST`, call `canCreateCollection(userId)` before `createCollection`; return `403` if disallowed. |
| [src/app/api/upload/route.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/api/upload/route.ts) | Check `getUserProStatus(targetUserId)` after auth; return `403` if `!isPro`. |
| [src/app/settings/page.tsx](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/app/settings/page.tsx) | Pass `profileData.user.isPro` and `profileData.stats` (`totalItems`, `totalCollections`) into `<SubscriptionCard />`. |
| [src/lib/db/profile.ts](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/db/profile.ts) | Optionally cancel active Stripe subscription inside `deleteUserAccount()` before deleting the user record in Prisma. |

---

## 5. Stripe Dashboard Setup Steps

1. **Create Product & Prices**:
   - In the Stripe Dashboard (Test Mode), go to **Product catalog → Add product**.
   - Name: **DevStash Pro**.
   - Add Price 1: **\$8.00 USD / Monthly** (recurring). Copy Price ID (`price_...`) to `STRIPE_PRICE_ID_MONTHLY`.
   - Add Price 2: **\$72.00 USD / Yearly** (recurring). Copy Price ID (`price_...`) to `STRIPE_PRICE_ID_YEARLY`.
2. **Configure Customer Portal**:
   - Go to **Settings → Billing → Customer portal**.
   - Enable **Cancel subscriptions**, **Switch plans** (between Monthly and Yearly prices), and **Update payment methods**.
   - Save settings.
3. **API Keys**:
   - Copy **Publishable key** (`pk_test_...`) to `STRIPE_PUBLISHABLE_KEY` and **Secret key** (`sk_test_...`) to `STRIPE_SECRET_KEY` in `.env`.
4. **Webhook Endpoint**:
   - **Local Development**: Run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the `whsec_...` signing secret to `STRIPE_WEBHOOK_SECRET`.
   - **Production**: Add webhook endpoint `https://<your-domain>/api/stripe/webhook` listening to `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, and `invoice.payment_failed`.

---

## 6. Testing Checklist

- [ ] **Unit Tests (`npm test`)**:
  - `canCreateItem` allows `< 50` text/link items for Free users, blocks `>= 50` items, blocks `file`/`image` for Free users, and allows all for Pro users.
  - `canCreateCollection` allows `< 3` collections for Free users, blocks `>= 3`, and allows unlimited for Pro users.
  - `createItem` server action rejects over-limit / Pro-only items cleanly.
- [ ] **Checkout & Webhook Flow (Local Stripe CLI)**:
  - Clicking **Upgrade to Pro** (Monthly or Yearly) redirects to Stripe Checkout.
  - Completing test payment (`4242...`) fires `checkout.session.completed`, updates `isPro = true`, `stripeCustomerId`, and `stripeSubscriptionId` in Neon `development` DB.
  - Reloading `/settings` or `/profile` shows **PRO** badge without signing out/in.
- [ ] **Billing Portal & Cancellation**:
  - Clicking **Manage Billing** opens Stripe Customer Portal.
  - Canceling subscription fires `customer.subscription.deleted` (or `updated` at period end) and resets `isPro = false`.
- [ ] **Feature Gating**:
  - Free user attempting `POST /api/upload` receives `403`.
  - Free user attempting 4th collection receives `403` with clear upgrade message.
  - Free user attempting 51st item receives error message in `CreateItemDialog`.
  - Free user with existing files can still download them via `GET /api/download`.
- [ ] **Build & Lint**: `npm run lint` and `npm run build` pass with zero errors.

---

## 7. Implementation Order

1. **Install dependency & verify env**: Install `stripe` (`npm install stripe`) and populate `.env` Stripe keys.
2. **Core Stripe & Subscription utilities**: Create `src/lib/stripe.ts`, `src/lib/subscription.ts`, and `src/lib/subscription.test.ts`; run `npm test`.
3. **NextAuth session sync**: Update `src/types/next-auth.d.ts` and `src/auth.ts` with the Prisma-backed `jwt` and `session` callbacks.
4. **Stripe API routes**: Implement `/api/stripe/checkout`, `/api/stripe/portal`, and `/api/stripe/webhook`.
5. **Feature gating**: Wire `canCreateItem`, `canCreateCollection`, and `getUserProStatus` into `src/actions/items.ts`, `src/app/api/collections/route.ts`, and `src/app/api/upload/route.ts`; update `src/actions/items.test.ts`.
6. **Settings UI**: Build `src/components/settings/subscription-card.tsx` and integrate it into `src/app/settings/page.tsx`.
7. **End-to-end verification**: Test with Stripe CLI (`stripe listen`), then run `npm test`, `npm run lint`, and `npm run build`.
