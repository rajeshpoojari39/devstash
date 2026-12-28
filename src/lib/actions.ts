import { revalidatePath } from "next/cache";
import type { z } from "zod";

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Validates unknown input against a Zod schema and returns either the parsed
 * data or the first validation error message.
 */
export function validateInput<T>(
  schema: z.ZodType<T>,
  data: unknown,
  fallbackError: string,
): ValidationResult<T> {
  const validation = schema.safeParse(data);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return {
      success: false,
      error: firstIssue ? firstIssue.message : fallbackError,
    };
  }

  return {
    success: true,
    data: validation.data,
  };
}

/**
 * Revalidates a list of Next.js cache paths, ignoring errors when called
 * outside a request context (e.g. unit tests).
 */
export function safeRevalidatePaths(paths: string[]): void {
  try {
    for (const path of paths) {
      revalidatePath(path);
    }
  } catch {
    // Ignore revalidation errors in non-request contexts (e.g. unit tests)
  }
}
