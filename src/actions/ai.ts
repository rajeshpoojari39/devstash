"use server";

import { getAuthenticatedUserId } from "@/lib/auth";
import { canUseAiFeature } from "@/lib/usage-limits";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  AI_FALLBACK_MODEL_ID,
  AI_MODEL_ID,
  getOpenRouterClient,
} from "@/lib/ai/openrouter";
import {
  aiDescriptionResponseSchema,
  aiOptimizePromptResponseSchema,
  aiTagsResponseSchema,
  explainCodeSchema,
  ExplainCodeInput,
  generateAutoTagsSchema,
  GenerateAutoTagsInput,
  generateItemDescriptionSchema,
  GenerateItemDescriptionInput,
  MAX_AI_CONTENT_CHARS,
  optimizePromptSchema,
  OptimizePromptInput,
  OptimizePromptResult,
} from "@/lib/validations/ai";
import type { ActionResult } from "@/lib/validations/item";

function stripMarkdownFences(text: string): string {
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

function normalizeSuggestedTags(
  rawTags: string[],
  existingTags: string[],
): string[] {
  const existingSet = new Set(
    existingTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
  );
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const tag of rawTags) {
    const clean = tag.trim().toLowerCase();
    if (!clean || existingSet.has(clean) || seen.has(clean)) {
      continue;
    }
    seen.add(clean);
    normalized.push(clean);
    if (normalized.length >= 5) {
      break;
    }
  }

  return normalized;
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

/**
 * Generates 3-5 concise lowercase tag suggestions for an item using OpenRouter.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function generateAutoTags(
  input: GenerateAutoTagsInput,
): Promise<ActionResult<string[]>> {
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
    const validation = generateAutoTagsSchema.safeParse(input);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return {
        success: false,
        error: firstIssue
          ? firstIssue.message
          : "Invalid input for AI tagging.",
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

    // 5. Truncate content to protect token budget
    const { title, content, type, existingTags } = validation.data;
    const truncatedContent = content.slice(0, MAX_AI_CONTENT_CHARS);

    // 6. Call OpenRouter Chat API (try primary model, fall back to openrouter/free on upstream 429)
    const client = getOpenRouterClient();
    const response = await client.chat.send({
      chatRequest: {
        models: [AI_MODEL_ID, AI_FALLBACK_MODEL_ID],
        temperature: 0.2,
        maxTokens: 1000,
        responseFormat: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are a developer knowledge base tagger. Return ONLY valid JSON with key "tags": an array of 3 to 5 concise lowercase kebab-case tags. Do not wrap JSON in markdown code fences.',
          },
          {
            role: "user",
            content: `<item type="${type}">\n<title>${title}</title>\n<content>${truncatedContent}</content>\n</item>`,
          },
        ],
      },
    });

    const rawText = extractTextContent(response.choices?.[0]?.message?.content);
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

    // 7. Parse & validate JSON response (stripping markdown fences if present)
    const cleanedText = stripMarkdownFences(rawText);
    const parsedJson: unknown = JSON.parse(cleanedText);
    const parsedResult = aiTagsResponseSchema.safeParse(parsedJson);

    if (!parsedResult.success) {
      return {
        success: false,
        error: "Could not parse AI tag suggestions. Please try again.",
      };
    }

    const rawTags = Array.isArray(parsedResult.data)
      ? parsedResult.data
      : parsedResult.data.tags;

    const normalizedTags = normalizeSuggestedTags(rawTags, existingTags);
    if (normalizedTags.length === 0) {
      return {
        success: false,
        error: "No new tag suggestions were found for this item.",
      };
    }

    return {
      success: true,
      data: normalizedTags,
    };
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn("OpenRouter rate limit error in generateAutoTags:", error);
      return {
        success: false,
        error:
          "AI service is temporarily rate-limited. Please try again in a moment.",
      };
    }

    console.error("Error in generateAutoTags:", error);
    return {
      success: false,
      error: "Failed to generate tag suggestions. Please try again.",
    };
  }
}

function buildDescriptionContext(input: GenerateItemDescriptionInput): string {
  const parts: string[] = [];

  if (input.title) {
    parts.push(`<title>${input.title}</title>`);
  }
  if (input.language) {
    parts.push(`<language>${input.language}</language>`);
  }
  if (input.url) {
    parts.push(`<url>${input.url}</url>`);
  }
  if (input.fileName) {
    parts.push(`<fileName>${input.fileName}</fileName>`);
  }
  if (input.content.trim()) {
    parts.push(
      `<content>${input.content.slice(0, MAX_AI_CONTENT_CHARS)}</content>`,
    );
  }

  return `<item type="${input.type}">\n${parts.join("\n")}\n</item>`;
}

/**
 * Generates a concise 1-2 sentence description/summary for an item using OpenRouter.
 * Works from any available unsaved fields across all item types.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function generateItemDescription(
  input: GenerateItemDescriptionInput,
): Promise<ActionResult<string>> {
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
    const validation = generateItemDescriptionSchema.safeParse(input);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return {
        success: false,
        error: firstIssue
          ? firstIssue.message
          : "Invalid input for AI description generation.",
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
    const client = getOpenRouterClient();
    const response = await client.chat.send({
      chatRequest: {
        models: [AI_MODEL_ID, AI_FALLBACK_MODEL_ID],
        temperature: 0.2,
        maxTokens: 300,
        responseFormat: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are a developer knowledge base assistant. Write a concise 1 to 2 sentence description summarizing what this item is or does based on the available details. Return ONLY valid JSON with key "description": a plain text string of 1 to 2 sentences. Do not wrap JSON in markdown code fences.',
          },
          {
            role: "user",
            content: buildDescriptionContext(validation.data),
          },
        ],
      },
    });

    const rawText = extractTextContent(response.choices?.[0]?.message?.content);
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

    // 6. Parse & validate JSON response
    const cleanedText = stripMarkdownFences(rawText);
    const parsedJson: unknown = JSON.parse(cleanedText);
    const parsedResult = aiDescriptionResponseSchema.safeParse(parsedJson);

    if (!parsedResult.success) {
      return {
        success: false,
        error: "Could not parse generated description. Please try again.",
      };
    }

    return {
      success: true,
      data: parsedResult.data.description,
    };
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn(
        "OpenRouter rate limit error in generateItemDescription:",
        error,
      );
      return {
        success: false,
        error:
          "AI service is temporarily rate-limited. Please try again in a moment.",
      };
    }

    console.error("Error in generateItemDescription:", error);
    return {
      success: false,
      error: "Failed to generate description. Please try again.",
    };
  }
}

function buildExplainCodeContext(input: ExplainCodeInput): string {
  const parts: string[] = [];

  if (input.title) {
    parts.push(`<title>${input.title}</title>`);
  }
  if (input.language) {
    parts.push(`<language>${input.language}</language>`);
  }

  parts.push(
    `<code>${input.code.slice(0, MAX_AI_CONTENT_CHARS)}</code>`,
  );

  return `<item type="${input.type}">\n${parts.join("\n")}\n</item>`;
}

/**
 * Generates a concise (~200-300 word) markdown explanation for a code snippet or command.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function explainCode(
  input: ExplainCodeInput,
): Promise<ActionResult<string>> {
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
    const validation = explainCodeSchema.safeParse(input);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return {
        success: false,
        error: firstIssue
          ? firstIssue.message
          : "Invalid input for code explanation.",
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
    const client = getOpenRouterClient();
    const response = await client.chat.send({
      chatRequest: {
        models: [AI_MODEL_ID, AI_FALLBACK_MODEL_ID],
        temperature: 0.2,
        maxTokens: 700,
        messages: [
          {
            role: "system",
            content:
              "You are a senior developer assistant. Explain what the provided code snippet or terminal command does in concise markdown (~200-300 words). Use short headings and bulleted lists to cover its purpose, step-by-step behavior, and key concepts, flags, or edge cases. Do NOT use markdown tables or raw HTML tags like <br>. Return only clean markdown without wrapping the entire response in a code block.",
          },
          {
            role: "user",
            content: buildExplainCodeContext(validation.data),
          },
        ],
      },
    });

    const explanation = extractTextContent(
      response.choices?.[0]?.message?.content,
    ).trim();

    if (!explanation) {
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

    return {
      success: true,
      data: explanation,
    };
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn("OpenRouter rate limit error in explainCode:", error);
      return {
        success: false,
        error:
          "AI service is temporarily rate-limited. Please try again in a moment.",
      };
    }

    console.error("Error in explainCode:", error);
    return {
      success: false,
      error: "Failed to explain code. Please try again.",
    };
  }
}

function buildOptimizePromptContext(input: OptimizePromptInput): string {
  const parts: string[] = [];

  if (input.title) {
    parts.push(`<title>${input.title}</title>`);
  }

  parts.push(
    `<prompt>${input.prompt.slice(0, MAX_AI_CONTENT_CHARS)}</prompt>`,
  );

  return `<item type="prompt">\n${parts.join("\n")}\n</item>`;
}

/**
 * Evaluates a developer prompt and returns a refined version when improvements are needed.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function optimizePrompt(
  input: OptimizePromptInput,
): Promise<ActionResult<OptimizePromptResult>> {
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
    const validation = optimizePromptSchema.safeParse(input);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return {
        success: false,
        error: firstIssue
          ? firstIssue.message
          : "Invalid input for prompt optimization.",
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
    const client = getOpenRouterClient();
    const response = await client.chat.send({
      chatRequest: {
        models: [AI_MODEL_ID, AI_FALLBACK_MODEL_ID],
        temperature: 0.3,
        maxTokens: 1200,
        messages: [
          {
            role: "system",
            content:
              'You are an expert prompt engineer. Inspect the provided prompt and evaluate whether it can be meaningfully improved for clarity, specificity, structure, role/context, constraints, or output format. Preserve the user\'s original intent and any placeholders/variables (like {{variable}} or [placeholder]). Return ONLY a valid JSON object with keys: "needsRefinement" (boolean: true if refinement improves the prompt, false if it is already clear and well-structured), "summary" (1-2 concise sentences explaining what was improved or why the prompt is already solid), and "optimizedPrompt" (string: the refined markdown prompt, or the original prompt if needsRefinement is false). Do not wrap the JSON in markdown code fences or include any extra text.',
          },
          {
            role: "user",
            content: buildOptimizePromptContext(validation.data),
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

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(stripMarkdownFences(rawText));
    } catch {
      console.warn(
        "Failed to parse JSON from optimizePrompt AI response:",
        rawText,
      );
      return {
        success: false,
        error:
          "Could not parse optimized prompt from AI response. Please try again.",
      };
    }

    const parsedResult = aiOptimizePromptResponseSchema.safeParse(parsedJson);
    if (!parsedResult.success) {
      return {
        success: false,
        error:
          "Could not parse optimized prompt from AI response. Please try again.",
      };
    }

    return {
      success: true,
      data: parsedResult.data,
    };
  } catch (error) {
    if (isRateLimitError(error)) {
      console.warn("OpenRouter rate limit error in optimizePrompt:", error);
      return {
        success: false,
        error:
          "AI service is temporarily rate-limited. Please try again in a moment.",
      };
    }

    console.error("Error in optimizePrompt:", error);
    return {
      success: false,
      error: "Failed to optimize prompt. Please try again.",
    };
  }
}
