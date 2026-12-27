import { z } from "zod";

export const MAX_AI_CONTENT_CHARS = 2000;

export const generateAutoTagsSchema = z.object({
  title: z.string().trim().min(1, "Title is required to suggest tags."),
  content: z.string().optional().default(""),
  type: z
    .enum([
      "snippet",
      "prompt",
      "command",
      "note",
      "link",
      "file",
      "image",
    ])
    .optional()
    .default("snippet"),
  existingTags: z.array(z.string()).optional().default([]),
});

export type GenerateAutoTagsInput = z.infer<typeof generateAutoTagsSchema>;

export const aiTagsResponseSchema = z.union([
  z.object({
    tags: z.array(z.string()),
  }),
  z.array(z.string()),
]);

export const generateItemDescriptionSchema = z
  .object({
    title: z.string().trim().optional().default(""),
    content: z.string().optional().default(""),
    url: z.string().trim().optional().default(""),
    language: z.string().trim().optional().default(""),
    fileName: z.string().trim().optional().default(""),
    type: z
      .enum([
        "snippet",
        "prompt",
        "command",
        "note",
        "link",
        "file",
        "image",
      ])
      .optional()
      .default("snippet"),
  })
  .refine(
    (data) =>
      Boolean(
        data.title.trim() ||
          data.content.trim() ||
          data.url.trim() ||
          data.fileName.trim(),
      ),
    {
      message:
        "Please provide a title, content, URL, or file before generating a description.",
    },
  );

export type GenerateItemDescriptionInput = z.infer<
  typeof generateItemDescriptionSchema
>;

export const aiDescriptionResponseSchema = z.object({
  description: z.string().trim().min(1),
});

export const explainCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Code is required to generate an explanation."),
  language: z.string().trim().optional().default(""),
  type: z.enum(["snippet", "command"]).optional().default("snippet"),
  title: z.string().trim().optional().default(""),
});

export type ExplainCodeInput = z.infer<typeof explainCodeSchema>;

export const optimizePromptSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Prompt content is required to optimize."),
  title: z.string().trim().optional().default(""),
});

export type OptimizePromptInput = z.infer<typeof optimizePromptSchema>;

export const aiOptimizePromptResponseSchema = z.object({
  needsRefinement: z.boolean(),
  summary: z.string().trim().min(1),
  optimizedPrompt: z.string().trim().min(1),
});

export type OptimizePromptResult = z.infer<
  typeof aiOptimizePromptResponseSchema
>;
