"use server";

import { runAiAction, stripMarkdownFences } from "@/lib/ai/action-helper";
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
import type { ActionResult } from "@/types/action";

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

/**
 * Generates 3-5 concise lowercase tag suggestions for an item using OpenRouter.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function generateAutoTags(
  input: GenerateAutoTagsInput,
): Promise<ActionResult<string[]>> {
  return runAiAction<GenerateAutoTagsInput, string[]>({
    schema: generateAutoTagsSchema,
    input,
    validationErrorMessage: "Invalid input for AI tagging.",
    actionName: "generateAutoTags",
    errorMessage: "Failed to generate tag suggestions. Please try again.",
    buildRequest: ({ title, content, type }) => ({
      temperature: 0.2,
      maxTokens: 1000,
      jsonMode: true,
      systemPrompt:
        'You are a developer knowledge base tagger. Return ONLY valid JSON with key "tags": an array of 3 to 5 concise lowercase kebab-case tags. Do not wrap JSON in markdown code fences.',
      userPrompt: `<item type="${type}">\n<title>${title}</title>\n<content>${content.slice(0, MAX_AI_CONTENT_CHARS)}</content>\n</item>`,
    }),
    parseResponse: (rawText, { existingTags }) => {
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
    },
  });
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
  return runAiAction<GenerateItemDescriptionInput, string>({
    schema: generateItemDescriptionSchema,
    input,
    validationErrorMessage: "Invalid input for AI description generation.",
    actionName: "generateItemDescription",
    errorMessage: "Failed to generate description. Please try again.",
    buildRequest: (data) => ({
      temperature: 0.2,
      maxTokens: 300,
      jsonMode: true,
      systemPrompt:
        'You are a developer knowledge base assistant. Write a concise 1 to 2 sentence description summarizing what this item is or does based on the available details. Return ONLY valid JSON with key "description": a plain text string of 1 to 2 sentences. Do not wrap JSON in markdown code fences.',
      userPrompt: buildDescriptionContext(data),
    }),
    parseResponse: (rawText) => {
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
    },
  });
}

function buildExplainCodeContext(input: ExplainCodeInput): string {
  const parts: string[] = [];

  if (input.title) {
    parts.push(`<title>${input.title}</title>`);
  }
  if (input.language) {
    parts.push(`<language>${input.language}</language>`);
  }

  parts.push(`<code>${input.code.slice(0, MAX_AI_CONTENT_CHARS)}</code>`);

  return `<item type="${input.type}">\n${parts.join("\n")}\n</item>`;
}

/**
 * Generates a concise (~200-300 word) markdown explanation for a code snippet or command.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function explainCode(
  input: ExplainCodeInput,
): Promise<ActionResult<string>> {
  return runAiAction<ExplainCodeInput, string>({
    schema: explainCodeSchema,
    input,
    validationErrorMessage: "Invalid input for code explanation.",
    actionName: "explainCode",
    errorMessage: "Failed to explain code. Please try again.",
    buildRequest: (data) => ({
      temperature: 0.2,
      maxTokens: 700,
      systemPrompt:
        "You are a senior developer assistant. Explain what the provided code snippet or terminal command does in concise markdown (~200-300 words). Use short headings and bulleted lists to cover its purpose, step-by-step behavior, and key concepts, flags, or edge cases. Do NOT use markdown tables or raw HTML tags like <br>. Return only clean markdown without wrapping the entire response in a code block.",
      userPrompt: buildExplainCodeContext(data),
    }),
    parseResponse: (rawText) => ({
      success: true,
      data: rawText,
    }),
  });
}

function buildOptimizePromptContext(input: OptimizePromptInput): string {
  const parts: string[] = [];

  if (input.title) {
    parts.push(`<title>${input.title}</title>`);
  }

  parts.push(`<prompt>${input.prompt.slice(0, MAX_AI_CONTENT_CHARS)}</prompt>`);

  return `<item type="prompt">\n${parts.join("\n")}\n</item>`;
}

/**
 * Evaluates a developer prompt and returns a refined version when improvements are needed.
 * Requires authentication, DevStash Pro subscription, and respects rate limits.
 */
export async function optimizePrompt(
  input: OptimizePromptInput,
): Promise<ActionResult<OptimizePromptResult>> {
  return runAiAction<OptimizePromptInput, OptimizePromptResult>({
    schema: optimizePromptSchema,
    input,
    validationErrorMessage: "Invalid input for prompt optimization.",
    actionName: "optimizePrompt",
    errorMessage: "Failed to optimize prompt. Please try again.",
    buildRequest: (data) => ({
      temperature: 0.3,
      maxTokens: 1200,
      systemPrompt:
        'You are an expert prompt engineer. Inspect the provided prompt and evaluate whether it can be meaningfully improved for clarity, specificity, structure, role/context, constraints, or output format. Preserve the user\'s original intent and any placeholders/variables (like {{variable}} or [placeholder]). Return ONLY a valid JSON object with keys: "needsRefinement" (boolean: true if refinement improves the prompt, false if it is already clear and well-structured), "summary" (1-2 concise sentences explaining what was improved or why the prompt is already solid), and "optimizedPrompt" (string: the refined markdown prompt, or the original prompt if needsRefinement is false). Do not wrap the JSON in markdown code fences or include any extra text.',
      userPrompt: buildOptimizePromptContext(data),
    }),
    parseResponse: (rawText) => {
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
    },
  });
}
