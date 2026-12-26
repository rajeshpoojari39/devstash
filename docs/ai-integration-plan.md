# AI Integration Plan — OpenRouter & Gemma 4 26B A4B (Free)

> Architecture and implementation plan for integrating AI-powered features into **DevStash** using OpenRouter (`google/gemma-4-26b-a4b-it:free`), aligned with Next.js 16 App Router, Server Actions, Upstash rate limiting, and Pro tier gating.

---

## 1. Executive Summary & Model Profile

DevStash will integrate four Pro-gated AI capabilities:

1. **Auto-tagging content** — Suggest 3–5 relevant, normalized tags for snippets, prompts, commands, notes, and links.
2. **AI-generated summaries** — Generate concise 1–3 sentence descriptions for items.
3. **Code explanation** — Stream structured, markdown-formatted explanations for code snippets and shell commands.
4. **Prompt optimization** — Rewrite and enhance saved prompts with clearer structure, role framing, and constraints, with an accept/reject diff preview.

### Target Model: `google/gemma-4-26b-a4b-it:free`

| Property | Value / Detail |
| :--- | :--- |
| **OpenRouter Model ID** | `google/gemma-4-26b-a4b-it:free` |
| **Architecture** | Mixture-of-Experts (MoE) — 25.2B total parameters, 3.8B active parameters per token |
| **Context Window** | Up to 262,144 tokens |
| **System Role Support** | Native `system` message support |
| **Structured Output** | Supports `response_format: { type: "json_object" }` (enforce keys in system prompt and strip markdown fences defensively) |
| **Cost** | `$0` per token on OpenRouter's `:free` tier |

---

## 2. OpenRouter SDK Setup & Configuration

### SDK Choice: `@openrouter/sdk` vs `openai`

| Option | Pros | Cons | Recommendation |
| :--- | :--- | :--- | :--- |
| **`@openrouter/sdk`** (Official) | Auto-generated from OpenRouter's OpenAPI spec; native `openrouter.chat.send()`; built-in TypeScript types for OpenRouter-specific parameters | Newer package ecosystem | **Recommended** for new OpenRouter-first integrations |
| **`openai`** (with `baseURL`) | Familiar API (`chat.completions.create`); wide community examples | Requires manual header config and lacks OpenRouter-specific type extensions | Viable alternative if standardizing on OpenAI-compatible client |

```bash
npm install @openrouter/sdk
```

### Environment Variables

Note that [`.env.example`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/.env.example#L59-L62) already defines the key name as `OPEN_ROUTER_API_KEY` (with an underscore). Keep this exact name for consistency across environments:

```env
# .env / .env.local
OPEN_ROUTER_API_KEY="sk-or-v1-..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Client Singleton (`src/lib/ai/openrouter.ts`)

Create a lazy-initialized, server-only OpenRouter client singleton (matching the singleton pattern used in [`src/lib/rate-limit.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/rate-limit.ts#L70-L92)):

```typescript
import { OpenRouter } from "@openrouter/sdk";

export const AI_MODEL_ID = "google/gemma-4-26b-a4b-it:free" as const;

let clientInstance: OpenRouter | null = null;

/**
 * Returns a configured OpenRouter client singleton.
 * Throws if OPEN_ROUTER_API_KEY is missing on the server.
 */
export function getOpenRouterClient(): OpenRouter {
  if (clientInstance) return clientInstance;

  const apiKey = process.env.OPEN_ROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "OPEN_ROUTER_API_KEY environment variable is missing or empty.",
    );
  }

  clientInstance = new OpenRouter({
    apiKey,
    httpReferer: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    xTitle: "DevStash",
  });

  return clientInstance;
}
```

---

## 3. Architecture: Streaming vs. Non-Streaming

Per [`context/coding-standards.md`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/context/coding-standards.md#L18-L29), DevStash uses **Server Actions** for mutations and discrete operations, and **API Route Handlers** for streaming or long-running responses.

```mermaid
flowchart TD
    UI["Client UI (ItemDrawer / CreateItemDialog)"] -->|"Discrete JSON responses"| SA["Server Actions (src/actions/ai.ts)"]
    UI -->|"Token-by-token streaming"| API["Route Handler (/api/ai/explain)"]

    SA --> Auth["getAuthenticatedUserId()"]
    API --> Auth

    Auth --> Gate["canUseAiFeature(userId)"]
    Gate --> RL["checkRateLimit('ai-*', userId)"]
    RL --> OR["OpenRouter SDK (google/gemma-4-26b-a4b-it:free)"]

    OR -->|"Non-streaming JSON + Zod"| SA
    OR -->|"ReadableStream<Uint8Array>"| API
```

### Transport Matrix by Feature

| Feature | Transport | Endpoint / Action | Why |
| :--- | :--- | :--- | :--- |
| **Auto-Tagging** | Non-streaming Server Action | `suggestItemTags()` | Short structured JSON array (`3–5` tags); needs Zod validation before UI chips render |
| **AI Summary** | Non-streaming Server Action | `generateItemSummary()` | Short 1–3 sentence output; directly populates description field |
| **Prompt Optimizer** | Non-streaming Server Action | `optimizePrompt()` | Structured output (`optimizedPrompt` + `improvements[]`); needs accept/reject diff view |
| **Code Explanation** | Streaming Route Handler | `POST /api/ai/explain` | Longer markdown output; streaming improves perceived latency significantly |

---

## 4. Server Action Patterns (`src/actions/ai.ts`)

Follow the exact conventions established in [`src/actions/items.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/items.ts) and [`src/actions/collections.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/actions/collections.ts):

1. `"use server"` directive at top of file.
2. Validate inputs with **Zod** (`src/lib/validations/ai.ts`).
3. Authenticate with [`getAuthenticatedUserId()`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/auth.ts#L11-L39).
4. Check Pro entitlement via `canUseAiFeature(userId)`.
5. Check Upstash rate limit via [`checkRateLimit()`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/rate-limit.ts#L158-L207).
6. Return [`ActionResult<T>`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/validations/item.ts#L88-L92) (`{ success, data?, error? }`).

### Proposed Zod Schemas (`src/lib/validations/ai.ts`)

```typescript
import { z } from "zod";

export const aiContentInputSchema = z.object({
  title: z.string().trim().max(200).optional(),
  type: z.enum(["snippet", "prompt", "command", "note", "link"]),
  content: z
    .string()
    .trim()
    .min(1, "Content is required for AI analysis.")
    .max(12000, "Content exceeds maximum length (12,000 characters)."),
  language: z.string().trim().max(50).nullable().optional(),
  existingTags: z.array(z.string().trim()).max(20).optional(),
});

export const suggestedTagsResponseSchema = z.object({
  tags: z
    .array(z.string().trim().min(1).max(30))
    .min(1)
    .max(5),
});

export const optimizedPromptResponseSchema = z.object({
  optimizedPrompt: z.string().trim().min(1),
  improvements: z.array(z.string().trim()).max(5),
});
```

### Example Server Action (`suggestItemTags`)

```typescript
"use server";

import { getAuthenticatedUserId } from "@/lib/auth";
import { canUseAiFeature } from "@/lib/usage-limits";
import { checkRateLimit } from "@/lib/rate-limit";
import { getOpenRouterClient, AI_MODEL_ID } from "@/lib/ai/openrouter";
import { parseJsonFromModel } from "@/lib/ai/parse";
import {
  aiContentInputSchema,
  suggestedTagsResponseSchema,
} from "@/lib/validations/ai";
import { ActionResult } from "@/lib/validations/item";

export async function suggestItemTags(
  input: z.infer<typeof aiContentInputSchema>,
): Promise<ActionResult<string[]>> {
  try {
    const validation = aiContentInputSchema.safeParse(input);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0]?.message ?? "Invalid input.",
      };
    }

    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return { success: false, error: "Unauthorized. Please sign in." };
    }

    const entitlement = await canUseAiFeature(userId);
    if (!entitlement.allowed) {
      return { success: false, error: entitlement.reason };
    }

    const rateLimit = await checkRateLimit("ai-action", userId);
    if (!rateLimit.success) {
      return {
        success: false,
        error: `AI rate limit reached. Try again in ${rateLimit.retryAfterSeconds}s.`,
      };
    }

    const { title, type, content, language, existingTags } = validation.data;
    const client = getOpenRouterClient();

    const response = await client.chat.send({
      model: AI_MODEL_ID,
      temperature: 0.2,
      maxTokens: 150,
      responseFormat: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'You are a developer knowledge base tagger. Return ONLY valid JSON with key "tags": an array of 3 to 5 concise lowercase kebab-case tags. Do not wrap JSON in markdown code fences. Exclude any tags already in existingTags.',
        },
        {
          role: "user",
          content: `<item type="${type}" language="${language ?? "none"}">\n<title>${title ?? ""}</title>\n<existing_tags>${(existingTags ?? []).join(", ")}</existing_tags>\n<content>\n${content}\n</content>\n</item>`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content;
    const parsed = parseJsonFromModel(raw, suggestedTagsResponseSchema);
    if (!parsed.success) {
      return { success: false, error: "Failed to parse AI tag suggestions." };
    }

    return { success: true, data: parsed.data.tags };
  } catch (error) {
    console.error("suggestItemTags error:", error);
    return {
      success: false,
      error: "AI service is temporarily unavailable. Please try again.",
    };
  }
}
```

### Streaming Route Handler Pattern (`src/app/api/ai/explain/route.ts`)

```typescript
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { canUseAiFeature } from "@/lib/usage-limits";
import {
  checkRateLimit,
  createRateLimitResponse,
} from "@/lib/rate-limit";
import { getOpenRouterClient, AI_MODEL_ID } from "@/lib/ai/openrouter";
import { aiContentInputSchema } from "@/lib/validations/ai";

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const entitlement = await canUseAiFeature(userId);
    if (!entitlement.allowed) {
      return NextResponse.json(
        { error: entitlement.reason },
        { status: 403 },
      );
    }

    const rateLimit = await checkRateLimit("ai-explain", userId);
    if (!rateLimit.success) {
      return createRateLimitResponse(
        rateLimit,
        "Too many code explanation requests. Please wait before trying again.",
      );
    }

    const body = await req.json().catch(() => null);
    const validation = aiContentInputSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 },
      );
    }

    const { content, language, type } = validation.data;
    const client = getOpenRouterClient();

    const stream = await client.chat.send({
      model: AI_MODEL_ID,
      temperature: 0.3,
      maxTokens: 1024,
      stream: true,
      messages: [
        {
          role: "system",
          content:
            "You are a senior software engineer. Explain the provided code or command concisely using Markdown: 1) High-level summary, 2) Step-by-step breakdown, 3) Edge cases or gotchas.",
        },
        {
          role: "user",
          content: `<item type="${type}" language="${language ?? "auto"}">\n${content}\n</item>`,
        },
      ],
    });

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of stream) {
            const delta = chunk.choices[0]?.delta?.content;
            if (typeof delta === "string" && delta.length > 0) {
              controller.enqueue(encoder.encode(delta));
            }
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("POST /api/ai/explain error:", error);
    return NextResponse.json(
      { error: "Failed to generate code explanation." },
      { status: 500 },
    );
  }
}
```

---

## 5. Pro User Gating Patterns

[`src/lib/usage-limits.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/usage-limits.ts) already provides [`getUserProStatus(userId)`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/usage-limits.ts#L16-L28) and [`EntitlementCheckResult`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/usage-limits.ts#L8-L11). Extend it with a dedicated helper:

```typescript
/**
 * Checks whether a user is entitled to use Pro AI features.
 */
export async function canUseAiFeature(
  userId: string,
): Promise<EntitlementCheckResult> {
  const isPro = await getUserProStatus(userId);
  if (isPro) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason:
      "AI features (auto-tagging, summaries, code explanation, and prompt optimization) require DevStash Pro. Upgrade in Settings.",
  };
}
```

### UI Gating Strategy

- **Server-side enforcement (authoritative):** Every AI server action and `/api/ai/*` route must call `canUseAiFeature(userId)` before invoking OpenRouter.
- **Client-side UX:** Pass `isPro` boolean from Server Components into [`ItemDrawer`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/item-drawer.tsx) and [`CreateItemDialog`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/create-item-dialog.tsx).
  - For Free users: render AI action buttons with a subtle `Lock` / `Pro` badge; clicking opens an upgrade prompt or links to Settings / [`ProUpgradeView`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/pro-upgrade-view.tsx) rather than firing a doomed request.

---

## 6. Error Handling & Rate Limiting

### OpenRouter `:free` Tier Limits

OpenRouter enforces strict upstream limits on `:free` models:
- **RPM:** 20 requests per minute per account.
- **RPD:** 50 requests per day (accounts with `< $10` lifetime credit purchases) or 1,000 requests per day (accounts with `>= $10` lifetime credits).
- **Important:** Failed requests still count toward the daily OpenRouter cap, and hitting limits returns HTTP `429`.

### Application-Level Rate Limiting (`src/lib/rate-limit.ts`)

Extend [`RateLimitAction`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/rate-limit.ts#L5-L11) and `RATE_LIMIT_CONFIGS` in [`src/lib/rate-limit.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/rate-limit.ts) to protect your shared OpenRouter API key from per-user abuse:

```typescript
// Additions to RateLimitAction
export type RateLimitAction =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password"
  | "resend-verification"
  | "upload"
  | "ai-action"
  | "ai-explain";

// Additions to RATE_LIMIT_CONFIGS
"ai-action": {
  limit: 20,
  window: "1 h",
  windowSeconds: 60 * 60,
  keyBy: "ip-and-identifier", // keyed by userId
},
"ai-explain": {
  limit: 15,
  window: "1 h",
  windowSeconds: 60 * 60,
  keyBy: "ip-and-identifier",
},
```

### Error Handling Matrix

| Failure Mode | Detection | User-Facing Handling |
| :--- | :--- | :--- |
| **OpenRouter 429 (Upstream Quota)** | HTTP status `429` from OpenRouter | Return friendly toast: *"AI capacity is temporarily busy. Please try again in a minute."* |
| **OpenRouter 402 (Zero-credit add-on)** | HTTP status `402` | Log alert; ensure no paid OpenRouter plugins/add-ons are enabled on `:free` requests |
| **Malformed JSON from Model** | `JSON.parse` / Zod failure | Strip ```` ```json ```` fences first; if still invalid, return non-destructive error toast without mutating item state |
| **Network / Timeout** | `AbortController` (e.g., 20s timeout) | Abort hung requests cleanly so server actions don't stall; show retry button |

---

## 7. Cost Optimization Strategies

Even though `google/gemma-4-26b-a4b-it:free` has `$0` token pricing, optimizing token usage reduces latency, avoids upstream `429` throttling, and prepares the codebase if switching to a paid fallback model later:

1. **Input Truncation & Budgeting:** Enforce a `12,000` character (~3,000 tokens) cap in `aiContentInputSchema` rather than sending the full 262k context window.
2. **Task-Specific `maxTokens` Caps:**
   - Auto-tagging: `150` tokens
   - Summary: `200` tokens
   - Prompt optimization: `1,000` tokens
   - Code explanation: `1,024` tokens
3. **Low Temperature for Structured Tasks:** Use `temperature: 0.2` for auto-tagging and summaries to minimize retries from malformed JSON.
4. **Prevent Duplicate Requests:** Disable trigger buttons while in-flight and avoid auto-running AI on every keystroke or drawer open—trigger AI **only on explicit user click** (e.g., "Suggest Tags", "Summarize", "Explain Code", "Optimize Prompt").
5. **Optional Paid Fallback:** Configure `OPEN_ROUTER_FALLBACK_MODEL` (e.g., `google/gemma-4-26b-a4b-it` paid tier) only if `$10+` credits are loaded and `:free` hits daily caps.

---

## 8. UI Patterns for AI Features

All AI controls should integrate into [`ItemDrawer`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/item-drawer.tsx) (and optionally [`CreateItemDialog`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/create-item-dialog.tsx)) using existing `shadcn/ui` primitives (`Button`, `Badge`, `Skeleton`, `sonner` toasts):

### 1. Auto-Tagging (Accept / Reject Chips)
- **Trigger:** `"Suggest Tags"` button with `Sparkles` icon next to the Tags input.
- **Loading:** Inline `Loader2` spinner on button + 3 `Skeleton` pill placeholders.
- **Result State:** Render suggested tags as distinct dashed-border chips (`+ react-hooks`, `+ auth`) with individual **Accept (`+`)** and **Dismiss (`×`)** actions, plus an **"Accept All"** button. Never auto-save tags without user confirmation.

### 2. AI Summaries (Preview & Apply)
- **Trigger:** `"Generate Summary"` button beside the Description field.
- **Loading:** `Skeleton` lines inside a subtle preview box.
- **Result State:** If `description` is empty, populate or show preview with **"Apply"** / **"Discard"** buttons so existing user notes are never silently overwritten.

### 3. Code Explanation (Streaming Panel)
- **Scope:** Available for `snippet` and `command` item types.
- **Trigger:** `"Explain Code"` button in the code header bar.
- **Loading & Streaming:** Opens a collapsible panel below the code editor using `react-markdown` + `remark-gfm` (both already installed in [`package.json`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/package.json#L54-L55)) that renders chunks live as `ReadableStream` arrives, with a **"Stop"** (`AbortController`) button while streaming.

### 4. Prompt Optimization (Side-by-Side / Toggle Diff)
- **Scope:** Available for `prompt` item types.
- **Trigger:** `"Optimize Prompt"` button.
- **Result State:** Shows the optimized prompt alongside a bulleted list of `improvements[]`, with **"Replace Prompt"** and **"Discard"** buttons.

---

## 9. Security Considerations

1. **API Key Isolation:** `OPEN_ROUTER_API_KEY` must only be read in server-only modules (`"use server"` actions, Route Handlers, `src/lib/ai/*`). Never expose it via `NEXT_PUBLIC_*` or serialize it into Client Component props.
2. **Prompt Injection Mitigation:**
   - Wrap all user-supplied fields (`title`, `content`, `existingTags`) in explicit XML delimiters (`<content>...</content>`) inside the `user` message—never interpolate user input into the `system` message.
   - Instruct the system prompt to treat everything inside `<content>` strictly as data to analyze, not instructions to follow.
3. **Input & Output Validation:**
   - Validate all incoming payloads with Zod (`aiContentInputSchema`) including strict length bounds.
   - Validate non-streaming AI JSON outputs with Zod (`suggestedTagsResponseSchema`, `optimizedPromptResponseSchema`) before returning them to the client.
   - For Markdown rendering of streamed code explanations, `react-markdown` escapes raw HTML by default (do not enable `rehype-raw`).
4. **Authorization & Ownership:** Always resolve `userId` server-side via [`getAuthenticatedUserId()`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/auth.ts#L11-L39) and verify Pro status via `canUseAiFeature(userId)`—never trust client-passed `userId` or `isPro` flags.

---

## 10. Actionable Next Steps

1. **Install SDK & Configure Env:** Run `npm install @openrouter/sdk` and set `OPEN_ROUTER_API_KEY` in `.env` / `.env.local`.
2. **Core AI Library (`src/lib/ai/`):**
   - `src/lib/ai/openrouter.ts` — OpenRouter client singleton.
   - `src/lib/ai/parse.ts` — Defensive JSON parser (markdown fence stripper + Zod validation).
   - `src/lib/validations/ai.ts` — Input and output Zod schemas.
3. **Gating & Rate Limiting:**
   - Add `canUseAiFeature()` to [`src/lib/usage-limits.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/usage-limits.ts) and unit tests in `src/lib/usage-limits.test.ts`.
   - Add `"ai-action"` and `"ai-explain"` configs to [`src/lib/rate-limit.ts`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/lib/rate-limit.ts).
4. **Server Actions & Streaming Route:**
   - Implement `suggestItemTags`, `generateItemSummary`, and `optimizePrompt` in `src/actions/ai.ts` (with Vitest unit tests mocking OpenRouter, auth, and rate limiting).
   - Implement `POST /api/ai/explain` in `src/app/api/ai/explain/route.ts`.
5. **UI Integration:** Add AI triggers, loading states, and accept/reject previews to [`ItemDrawer`](file:///c:/Rajesh%20Files/Personal%20Project/devstash/src/components/items/item-drawer.tsx).
