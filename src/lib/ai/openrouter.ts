import { OpenRouter } from "@openrouter/sdk";

export const AI_MODEL_ID = "google/gemma-4-26b-a4b-it:free";
export const AI_FALLBACK_MODEL_ID = "openrouter/free";

let openRouterInstance: OpenRouter | null = null;

/**
 * Returns a singleton OpenRouter SDK client configured for DevStash.
 */
export function getOpenRouterClient(): OpenRouter {
  if (openRouterInstance) {
    return openRouterInstance;
  }

  const apiKey = process.env.OPEN_ROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPEN_ROUTER_API_KEY is not configured.");
  }

  openRouterInstance = new OpenRouter({
    apiKey,
    httpReferer: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    appTitle: "DevStash",
  });

  return openRouterInstance;
}
