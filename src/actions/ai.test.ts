import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateAutoTags,
  generateItemDescription,
  explainCode,
  optimizePrompt,
} from "@/actions/ai";
import * as authModule from "@/lib/auth";
import * as usageLimitsModule from "@/lib/usage-limits";
import * as rateLimitModule from "@/lib/rate-limit";
import * as openRouterModule from "@/lib/ai/openrouter";
import { MAX_AI_CONTENT_CHARS } from "@/lib/validations/ai";

vi.mock("@/lib/auth", () => ({
  getAuthenticatedUserId: vi.fn(),
}));

vi.mock("@/lib/usage-limits", () => ({
  canUseAiFeature: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

vi.mock("@/lib/ai/openrouter", () => ({
  AI_MODEL_ID: "google/gemma-4-26b-a4b-it:free",
  AI_FALLBACK_MODEL_ID: "openrouter/free",
  getOpenRouterClient: vi.fn(),
}));

describe("generateAutoTags server action", () => {
  const mockSend = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue("user-pro-1");
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: true,
    });
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: true,
      limit: 20,
      remaining: 19,
      reset: Date.now() + 3600_000,
      retryAfterSeconds: 0,
    });
    vi.mocked(openRouterModule.getOpenRouterClient).mockReturnValue({
      chat: { send: mockSend },
    } as never);
  });

  it("returns Unauthorized when user is not authenticated", async () => {
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue(null);

    const result = await generateAutoTags({
      title: "useDebounce Hook",
      content: "export function useDebounce() {}",
      type: "snippet",
      existingTags: [],
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Unauthorized");
    expect(usageLimitsModule.canUseAiFeature).not.toHaveBeenCalled();
  });

  it("blocks Free users via canUseAiFeature", async () => {
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: false,
      reason: "AI features require DevStash Pro. Upgrade in Settings.",
    });

    const result = await generateAutoTags({
      title: "useDebounce Hook",
      content: "export function useDebounce() {}",
      type: "snippet",
      existingTags: [],
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("DevStash Pro");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns validation error when title is empty", async () => {
    const result = await generateAutoTags({
      title: "   ",
      content: "some content",
      type: "snippet",
      existingTags: [],
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Title is required");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("enforces per-user AI rate limit", async () => {
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: false,
      limit: 20,
      remaining: 0,
      reset: Date.now() + 600_000,
      retryAfterSeconds: 600,
    });

    const result = await generateAutoTags({
      title: "Docker Compose",
      content: "services: ...",
      type: "command",
      existingTags: [],
    });

    expect(rateLimitModule.checkRateLimit).toHaveBeenCalledWith(
      "ai-action",
      "user-pro-1",
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("rate limit");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("parses { tags: [...] }, normalizes to lowercase, and excludes duplicates", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              tags: ["React", "TypeScript", " hooks ", "react", "custom-hook"],
            }),
          },
        },
      ],
    });

    const result = await generateAutoTags({
      title: "useDebounce Hook",
      content: "export function useDebounce() {}",
      type: "snippet",
      existingTags: ["React"],
    });

    expect(result).toEqual({
      success: true,
      data: ["typescript", "hooks", "custom-hook"],
    });
  });

  it("strips markdown code fences and handles plain array JSON response", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: '```json\n["docker", "devops", "containers"]\n```',
          },
        },
      ],
    });

    const result = await generateAutoTags({
      title: "Docker Prune",
      content: "docker system prune -a",
      type: "command",
      existingTags: [],
    });

    expect(result).toEqual({
      success: true,
      data: ["docker", "devops", "containers"],
    });
  });

  it("truncates content to 2000 characters before calling OpenRouter", async () => {
    const longContent = "a".repeat(3500);
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({ tags: ["notes", "long-text", "docs"] }),
          },
        },
      ],
    });

    await generateAutoTags({
      title: "Long Note",
      content: longContent,
      type: "note",
      existingTags: [],
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain(`<content>${"a".repeat(MAX_AI_CONTENT_CHARS)}</content>`);
    expect(userMessage).not.toContain("a".repeat(MAX_AI_CONTENT_CHARS + 1));
  });

  it("returns friendly error on OpenRouter 429 rate limit error", async () => {
    mockSend.mockRejectedValue({ statusCode: 429, message: "Rate limit exceeded" });

    const result = await generateAutoTags({
      title: "Test Item",
      content: "content",
      type: "snippet",
      existingTags: [],
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("rate-limited");
  });

  it("returns error when OpenRouter returns invalid JSON", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: "Not valid JSON at all",
          },
        },
      ],
    });

    const result = await generateAutoTags({
      title: "Test Item",
      content: "content",
      type: "snippet",
      existingTags: [],
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Failed to generate tag suggestions");
  });
});

describe("generateItemDescription server action", () => {
  const mockSend = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue("user-pro-1");
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: true,
    });
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: true,
      limit: 20,
      remaining: 19,
      reset: Date.now() + 3600_000,
      retryAfterSeconds: 0,
    });
    vi.mocked(openRouterModule.getOpenRouterClient).mockReturnValue({
      chat: { send: mockSend },
    } as never);
  });

  it("returns Unauthorized when user is not authenticated", async () => {
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue(null);

    const result = await generateItemDescription({
      title: "useDebounce Hook",
      content: "export function useDebounce() {}",
      url: "",
      language: "typescript",
      fileName: "",
      type: "snippet",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Unauthorized");
    expect(usageLimitsModule.canUseAiFeature).not.toHaveBeenCalled();
  });

  it("blocks Free users via canUseAiFeature", async () => {
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: false,
      reason: "AI features require DevStash Pro. Upgrade in Settings.",
    });

    const result = await generateItemDescription({
      title: "useDebounce Hook",
      content: "export function useDebounce() {}",
      url: "",
      language: "typescript",
      fileName: "",
      type: "snippet",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("DevStash Pro");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns validation error when all source fields are empty", async () => {
    const result = await generateItemDescription({
      title: "   ",
      content: "   ",
      url: "",
      language: "typescript",
      fileName: "",
      type: "snippet",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Please provide a title, content, URL, or file");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("generates a description using only URL when title is empty (link type)", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              description:
                "Official Next.js App Router documentation covering routing, layouts, and server components.",
            }),
          },
        },
      ],
    });

    const result = await generateItemDescription({
      title: "",
      content: "",
      url: "https://nextjs.org/docs/app",
      language: "",
      fileName: "",
      type: "link",
    });

    expect(result).toEqual({
      success: true,
      data: "Official Next.js App Router documentation covering routing, layouts, and server components.",
    });

    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain('<item type="link">');
    expect(userMessage).toContain("<url>https://nextjs.org/docs/app</url>");
  });

  it("generates a description using fileName for file/image types", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: '```json\n{"description": "Docker Compose configuration file for local services."}\n```',
          },
        },
      ],
    });

    const result = await generateItemDescription({
      title: "",
      content: "",
      url: "",
      language: "",
      fileName: "docker-compose.yml",
      type: "file",
    });

    expect(result).toEqual({
      success: true,
      data: "Docker Compose configuration file for local services.",
    });

    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain('<item type="file">');
    expect(userMessage).toContain("<fileName>docker-compose.yml</fileName>");
  });

  it("enforces per-user AI rate limit", async () => {
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: false,
      limit: 20,
      remaining: 0,
      reset: Date.now() + 120_000,
      retryAfterSeconds: 120,
    });

    const result = await generateItemDescription({
      title: "Docker Cleanup",
      content: "docker system prune -af",
      url: "",
      language: "bash",
      fileName: "",
      type: "command",
    });

    expect(rateLimitModule.checkRateLimit).toHaveBeenCalledWith(
      "ai-action",
      "user-pro-1",
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("rate limit");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("truncates content to MAX_AI_CONTENT_CHARS before calling OpenRouter", async () => {
    const longContent = "b".repeat(3500);
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              description: "A detailed note summarizing system architecture decisions.",
            }),
          },
        },
      ],
    });

    await generateItemDescription({
      title: "Architecture Note",
      content: longContent,
      url: "",
      language: "",
      fileName: "",
      type: "note",
    });

    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain(
      `<content>${"b".repeat(MAX_AI_CONTENT_CHARS)}</content>`,
    );
    expect(userMessage).not.toContain("b".repeat(MAX_AI_CONTENT_CHARS + 1));
  });

  it("returns friendly error on OpenRouter 429 rate limit error", async () => {
    mockSend.mockRejectedValue({
      statusCode: 429,
      message: "Rate limit exceeded",
    });

    const result = await generateItemDescription({
      title: "Prompt Template",
      content: "Act as a senior code reviewer.",
      url: "",
      language: "",
      fileName: "",
      type: "prompt",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("rate-limited");
  });

  it("returns error when OpenRouter returns empty or invalid description JSON", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({ description: "   " }),
          },
        },
      ],
    });

    const result = await generateItemDescription({
      title: "Test Item",
      content: "content",
      url: "",
      language: "",
      fileName: "",
      type: "snippet",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Could not parse generated description");
  });
});

describe("explainCode server action", () => {
  const mockSend = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue("user-pro-1");
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: true,
    });
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: true,
      limit: 20,
      remaining: 19,
      reset: Date.now() + 3600_000,
      retryAfterSeconds: 0,
    });
    vi.mocked(openRouterModule.getOpenRouterClient).mockReturnValue({
      chat: { send: mockSend },
    } as never);
  });

  it("returns Unauthorized when user is not authenticated", async () => {
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue(null);

    const result = await explainCode({
      code: "const x = 1;",
      language: "typescript",
      type: "snippet",
      title: "Const assignment",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Unauthorized");
    expect(usageLimitsModule.canUseAiFeature).not.toHaveBeenCalled();
  });

  it("blocks Free users via canUseAiFeature", async () => {
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: false,
      reason: "AI features require DevStash Pro. Upgrade in Settings.",
    });

    const result = await explainCode({
      code: "git rebase -i HEAD~3",
      language: "bash",
      type: "command",
      title: "Interactive Rebase",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("DevStash Pro");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns validation error when code is empty", async () => {
    const result = await explainCode({
      code: "   ",
      language: "typescript",
      type: "snippet",
      title: "Empty snippet",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Code is required");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("enforces per-user AI rate limit", async () => {
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: false,
      limit: 20,
      remaining: 0,
      reset: Date.now() + 300_000,
      retryAfterSeconds: 300,
    });

    const result = await explainCode({
      code: "docker compose up -d",
      language: "bash",
      type: "command",
      title: "Start containers",
    });

    expect(rateLimitModule.checkRateLimit).toHaveBeenCalledWith(
      "ai-action",
      "user-pro-1",
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("rate limit");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns markdown explanation for valid snippet or command", async () => {
    const markdownResponse =
      "### Overview\n\nThis command starts all services defined in `docker-compose.yml` in detached mode (`-d`).";
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: markdownResponse,
          },
        },
      ],
    });

    const result = await explainCode({
      code: "docker compose up -d",
      language: "bash",
      type: "command",
      title: "Start containers",
    });

    expect(result.success).toBe(true);
    expect(result.data).toBe(markdownResponse);
  });

  it("truncates code exceeding MAX_AI_CONTENT_CHARS", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: "Explains the truncated code.",
          },
        },
      ],
    });

    const longCode = "c".repeat(MAX_AI_CONTENT_CHARS + 500);
    await explainCode({
      code: longCode,
      language: "typescript",
      type: "snippet",
      title: "Long snippet",
    });

    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain(
      `<code>${"c".repeat(MAX_AI_CONTENT_CHARS)}</code>`,
    );
    expect(userMessage).not.toContain("c".repeat(MAX_AI_CONTENT_CHARS + 1));
  });

  it("returns friendly error on OpenRouter 429 rate limit error", async () => {
    mockSend.mockRejectedValue({
      statusCode: 429,
      message: "Rate limit exceeded",
    });

    const result = await explainCode({
      code: "const a = 1;",
      language: "typescript",
      type: "snippet",
      title: "Test",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("rate-limited");
  });

  it("returns error when OpenRouter returns empty content", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: "   ",
          },
        },
      ],
    });

    const result = await explainCode({
      code: "const a = 1;",
      language: "typescript",
      type: "snippet",
      title: "Test",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("empty response");
  });
});

describe("optimizePrompt server action", () => {
  const mockSend = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue("user-pro-1");
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: true,
    });
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: true,
      limit: 20,
      remaining: 19,
      reset: Date.now() + 3600_000,
      retryAfterSeconds: 0,
    });
    vi.mocked(openRouterModule.getOpenRouterClient).mockReturnValue({
      chat: { send: mockSend },
    } as never);
  });

  it("returns Unauthorized when user is not authenticated", async () => {
    vi.mocked(authModule.getAuthenticatedUserId).mockResolvedValue(null);

    const result = await optimizePrompt({
      prompt: "Review this code",
      title: "Code Review",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Unauthorized");
    expect(usageLimitsModule.canUseAiFeature).not.toHaveBeenCalled();
  });

  it("blocks Free users via canUseAiFeature", async () => {
    vi.mocked(usageLimitsModule.canUseAiFeature).mockResolvedValue({
      allowed: false,
      reason: "AI features require DevStash Pro. Upgrade in Settings.",
    });

    const result = await optimizePrompt({
      prompt: "Write unit tests",
      title: "Tests",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("DevStash Pro");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns validation error when prompt is empty", async () => {
    const result = await optimizePrompt({
      prompt: "   ",
      title: "Empty prompt",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Prompt content is required");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("enforces per-user AI rate limit", async () => {
    vi.mocked(rateLimitModule.checkRateLimit).mockResolvedValue({
      success: false,
      limit: 20,
      remaining: 0,
      reset: Date.now() + 180_000,
      retryAfterSeconds: 180,
    });

    const result = await optimizePrompt({
      prompt: "Summarize this PR",
      title: "PR Summary",
    });

    expect(rateLimitModule.checkRateLimit).toHaveBeenCalledWith(
      "ai-action",
      "user-pro-1",
    );
    expect(result.success).toBe(false);
    expect(result.error).toContain("rate limit");
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("returns refined prompt when needsRefinement is true", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              needsRefinement: true,
              summary:
                "Added a clear expert role, specific review criteria, and structured output format.",
              optimizedPrompt:
                "Act as a senior engineer. Review the following code for bugs, security risks, and performance issues. Return findings as bullet points.",
            }),
          },
        },
      ],
    });

    const result = await optimizePrompt({
      prompt: "Review this code",
      title: "Code Review",
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      needsRefinement: true,
      summary:
        "Added a clear expert role, specific review criteria, and structured output format.",
      optimizedPrompt:
        "Act as a senior engineer. Review the following code for bugs, security risks, and performance issues. Return findings as bullet points.",
    });
  });

  it("parses markdown-fenced JSON when prompt needs no major refinement", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content:
              '```json\n{"needsRefinement":false,"summary":"The prompt already specifies role, constraints, and output format.","optimizedPrompt":"Act as a SQL expert. Optimize the query below."}\n```',
          },
        },
      ],
    });

    const result = await optimizePrompt({
      prompt: "Act as a SQL expert. Optimize the query below.",
      title: "SQL Optimizer",
    });

    expect(result.success).toBe(true);
    expect(result.data?.needsRefinement).toBe(false);
    expect(result.data?.optimizedPrompt).toBe(
      "Act as a SQL expert. Optimize the query below.",
    );
  });

  it("truncates prompt exceeding MAX_AI_CONTENT_CHARS", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              needsRefinement: true,
              summary: "Condensed and clarified instructions.",
              optimizedPrompt: "Refined prompt",
            }),
          },
        },
      ],
    });

    const longPrompt = "p".repeat(MAX_AI_CONTENT_CHARS + 500);
    await optimizePrompt({
      prompt: longPrompt,
      title: "Long prompt",
    });

    const callArg = mockSend.mock.calls[0][0];
    const userMessage = callArg.chatRequest.messages[1].content as string;
    expect(userMessage).toContain(
      `<prompt>${"p".repeat(MAX_AI_CONTENT_CHARS)}</prompt>`,
    );
    expect(userMessage).not.toContain("p".repeat(MAX_AI_CONTENT_CHARS + 1));
  });

  it("returns friendly error on OpenRouter 429 rate limit error", async () => {
    mockSend.mockRejectedValue({
      statusCode: 429,
      message: "Rate limit exceeded",
    });

    const result = await optimizePrompt({
      prompt: "Explain this error",
      title: "Error Explainer",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("rate-limited");
  });

  it("returns error when OpenRouter returns invalid JSON", async () => {
    mockSend.mockResolvedValue({
      choices: [
        {
          message: {
            content: "Not valid JSON at all",
          },
        },
      ],
    });

    const result = await optimizePrompt({
      prompt: "Generate tests",
      title: "Test Gen",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Could not parse optimized prompt");
  });
});
