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
