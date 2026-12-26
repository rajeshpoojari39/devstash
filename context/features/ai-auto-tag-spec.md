# AI Auto-Tagging

## Overview

Add AI-powered tag suggestions for items using OpenRouter with the **"Google: Gemma 4 26B A4B (free)"** (`google/gemma-4-26b-a4b-it:free`) model. Users click a "Suggest Tags" button in the tags area, and the AI returns 3–5 freeform tag suggestions based on the item's title and content. Each suggestion has accept/reject controls. This is a Pro-only feature with both UI-level and server-side gating. Since this is the first AI feature implemented, it also establishes the OpenRouter foundation (client singleton, server action patterns, Zod schemas, rate limit config, and Pro gating helper) for subsequent AI features.

## Requirements

- Create OpenRouter client singleton (`src/lib/ai/openrouter.ts`) with `AI_MODEL_ID = "google/gemma-4-26b-a4b-it:free"` (if not already created by a prior AI feature)
- Use the official `@openrouter/sdk` (`openrouter.chat.send()`) and keep it simple
- Create `generateAutoTags` server action in `src/actions/ai.ts` with auth (`getAuthenticatedUserId`), Pro gating (`canUseAiFeature`), Zod validation, and rate limiting
- Add AI rate limit config (`"ai-action"`, 20 requests/hour per user) to `src/lib/rate-limit.ts` (if not already added)
- Add `canUseAiFeature` helper to `src/lib/usage-limits.ts`
- Add "Suggest Tags" button (`Sparkles` icon, `ghost` variant) near the tags input in `CreateItemDialog` and `ItemDrawer` edit mode
- Display suggested tags as badges with accept (`Check`) and reject (`X`) controls per tag
- Accepted tags get added to the item's tag list (excluding duplicates already on the item)
- Tags are freeform (not limited to existing tags in the database)
- Truncate content to 2,000 chars before the API call
- Hide the Suggest Tags button for free users (Pro-only UI gating)
- Error handling via `sonner` toast (Pro gating, rate limit, OpenRouter 429/service errors)
- Follow existing codebase patterns (`ActionResult<T>`, Zod validation, Vitest mocking)
- Unit tests for the server action (`src/actions/ai.test.ts`)

## OpenRouter SDK & Gemma 4 26B A4B (free) Notes

### Use `@openrouter/sdk` Chat API

```typescript
import { OpenRouter } from "@openrouter/sdk";

const client = new OpenRouter({
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  httpReferer: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  xTitle: "DevStash",
});

const response = await client.chat.send({
  model: "google/gemma-4-26b-a4b-it:free",
  temperature: 0.2,
  maxTokens: 150,
  responseFormat: { type: "json_object" },
  messages: [
    {
      role: "system",
      content:
        'You are a developer knowledge base tagger. Return ONLY valid JSON with key "tags": an array of 3 to 5 concise lowercase kebab-case tags. Do not wrap JSON in markdown code fences.',
    },
    {
      role: "user",
      content: `<item type="snippet">\n<title>...</title>\n<content>...</content>\n</item>`,
    },
  ],
});

const text = response.choices[0]?.message?.content;
```

### Model & Platform Gotchas

- **Native System Role:** `google/gemma-4-26b-a4b-it:free` natively supports the `system` role—keep instructions in `system` and wrap untrusted user content in XML delimiters (`<content>...</content>`) inside `user` to mitigate prompt injection.
- **JSON Mode vs. Strict Schema:** Use `responseFormat: { type: "json_object" }` rather than strict `json_schema` (some free-tier provider backends do not support `json_schema` and return `400`/`404`).
- **Markdown Fence Stripping:** Open-weights models may occasionally wrap JSON in ```` ```json ... ``` ```` fences even in JSON mode. Strip markdown fences before `JSON.parse` and Zod validation.
- **Flexible JSON Shape:** The model may return `{"tags": ["a", "b"]}` OR `["a", "b"]` — handle both formats in the parser.
- **Tag Normalization:** Always normalize suggested tags to lowercase, trimmed (and deduplicated against existing item tags) after receiving them.
- **OpenRouter `:free` Rate Limits:** Upstream `:free` models are capped at **20 RPM** and **50 RPD** (or 1,000 RPD with $10+ lifetime credits), and failed requests count toward the daily cap. Truncating content to 2,000 chars, setting `maxTokens: 150`, and enforcing our Upstash `ai-action` limit (20 req/hr/user) protects the shared key.

## Notes

- `OPEN_ROUTER_API_KEY` is already defined in `.env.example` / `.env` (note the underscore between `OPEN` and `ROUTER`)
- `isPro` is available server-side via `getUserProStatus(userId)` — use server-side gating for enforcement, and pass `isPro` as a prop (or via session/layout) to `CreateItemDialog` and `ItemDrawer` for button visibility
- See [docs/ai-integration-plan.md](../../docs/ai-integration-plan.md) for full architectural context
