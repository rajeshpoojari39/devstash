import type { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/auth";
import { canUseAiFeature } from "@/lib/usage-limits";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateInput } from "@/lib/actions";
import {
  AI_FALLBACK_MODEL_ID,
  AI_MODEL_ID,
  getOpenRouterClient,
} from "@/lib/ai/openrouter";
import type { ActionResult } from "@/types/action";

/**
 * Strips leading/trailing markdown code fences from an AI text response.
 */
export function stripMarkdownFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractTextContent(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (
          typeof part === "object" &&
          part !== null &&
          "type" in part &&
          part.type === "text" &&
          "text" in part &&
          typeof part.text === "string"
        ) {
          return part.text;
        }
        return "";
      })
      .join("");
  }

  return "";
}

function isRateLimitError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const errObj = error as {
    statusCode?: unknown;
    status?: unknown;
    message?: unknown;
  };

  if (errObj.statusCode === 429 || errObj.status === 429) {
    return true;
  }

  if (typeof errObj.message === "string") {
    const msg = errObj.message.toLowerCase();
    return msg.includes("429") || msg.includes("rate limit");
  }

  return false;
}

export interface AiChatRequestConfig {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

export interface RunAiActionOptions<TInput, TOutput> {
  schema: z.ZodType<TInput>;
  input: unknown;
  validationErrorMessage: string;
  actionName: string;
  errorMessage: string;
  buildRequest: (data: TInput) => AiChatRequestConfig;
  parseResponse: (rawText: string, data: TInput) => ActionResult<TOutput>;
}

/**
 * Executes the shared AI server action pipeline: authentication, Pro gating,
 * Zod validation, per-user rate limiting, OpenRouter chat completion with
 * fallback model, empty-response handling, and unified error reporting.
 */
export async function runAiAction<TInput, TOutput>(
  options: RunAiActionOptions<TInput, TOutput>,
): Promise<ActionResult<TOutput>> {
  const {
    schema,
    input,
    validationErrorMessage,
    actionName,
    errorMessage,
    buildRequest,
    parseResponse,
  } = options;

  try {
    // 1. Authenticate user
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return {
        success: false,
        error: "Unauthorized. Please sign in to use AI features.",
      };
    }

    // 2. Enforce Pro-only gating
    const entitlement = await canUseAiFeature(userId);
    if (!entitlement.allowed) {
      return {
        success: false,
        error:
          entitlement.reason ??
          "AI features require DevStash Pro. Upgrade in Settings.",
      };
    }

    // 3. Validate input with Zod
    const validation = validateInput(schema, input, validationErrorMessage);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // 4. Enforce per-user AI rate limit
    const rateLimit = await checkRateLimit("ai-action", userId);
    if (!rateLimit.success) {
      const retrySec = Math.max(1, rateLimit.retryAfterSeconds);
      const minutes = Math.ceil(retrySec / 60);
      const waitMsg =
        minutes > 1 ? `${minutes} minutes` : `${retrySec} seconds`;
      return {
        success: false,
        error: `AI rate limit exceeded. Please try again in ${waitMsg}.`,
      };
    }

    // 5. Call OpenRouter Chat API (try primary model, fall back to openrouter/free on upstream 429)
    const requestConfig = buildRequest(validation.data);
    const client = getOpenRouterClient();
    const response = await client.chat.send({
      chatRequest: {
        models: [AI_MODEL_ID, AI_FALLBACK_MODEL_ID],
        temperature: requestConfig.temperature ?? 0.2,
        maxTokens: requestConfig.maxTokens ?? 1000,
        ...(requestConfig.jsonMode
          ? { responseFormat: { type: "json_object" as const } }
          : {}),
        messages: [
          {
            role: "system",
            content: requestConfig.systemPrompt,
          },
          {
            role: "user",
            content: requestConfig.userPrompt,
          },
        ],
      },
    });

    const rawText = extractTextContent(
      response.choices?.[0]?.message?.content,
    ).trim();

    if (!rawText) {
      console.warn(
        "Empty AI response from OpenRouter:",
        JSON.stringify({
          model: response.model,
          finishReason: response.choices?.[0]?.finishReason,
        }),
      );
      return {
        success: false,
        error: "AI service returned an empty response. Please try again.",
      };
    }

    return parseResponse(rawText, validation.data);
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn(`OpenRouter rate limit error in ${actionName}:`, error);
      return {
        success: false,
        error:
          "AI service is temporarily rate-limited. Please try again in a moment.",
      };
    }

    console.error(`Error in ${actionName}:`, error);
    return {
      success: false,
      error: errorMessage,
    };
  }
}
