import { describe, it, expect } from "vitest";
import { scoreSearchMatch } from "@/lib/search-utils";

describe("scoreSearchMatch", () => {
  it("returns 1 when query is empty or whitespace", () => {
    expect(scoreSearchMatch("useDebounce", "")).toBe(1);
    expect(scoreSearchMatch("useDebounce", "   ")).toBe(1);
  });

  it("ranks exact, prefix, word-prefix, and substring matches on label highest", () => {
    const exact = scoreSearchMatch("Test", "test");
    const prefix = scoreSearchMatch("Test Runner", "test");
    const wordPrefix = scoreSearchMatch("Unit Test", "test");
    const substring = scoreSearchMatch("Vitest Setup", "test");

    expect(exact).toBe(1);
    expect(prefix).toBeGreaterThan(wordPrefix);
    expect(wordPrefix).toBeGreaterThan(substring);
    expect(substring).toBeGreaterThan(0.8);
  });

  it("does not produce scattered false positives for normal words like 'test'", () => {
    expect(
      scoreSearchMatch("Authentication Setup", "test", [
        "note",
        "export const authConfig = { session: { strategy: 'jwt' } }",
      ]),
    ).toBe(0);

    expect(
      scoreSearchMatch("Next.js Dashboard", "test", [
        "snippet",
        "export default function DashboardLayout() { return state; }",
      ]),
    ).toBe(0);

    expect(
      scoreSearchMatch("Telescope Setup", "test", [
        "command",
        "telescope start --port 3000",
      ]),
    ).toBe(0);
  });

  it("supports CamelCase and word-boundary fuzzy matching on label", () => {
    expect(scoreSearchMatch("useDebounce", "udeb")).toBeGreaterThan(0);
    expect(scoreSearchMatch("React Patterns", "rp")).toBeGreaterThan(0);
    expect(scoreSearchMatch("Git Undo", "gundo")).toBeGreaterThan(0);
    expect(scoreSearchMatch("Terminal Commands", "tc")).toBeGreaterThan(0);
  });

  it("matches multi-word queries across label, type, and content preview", () => {
    expect(scoreSearchMatch("React Patterns", "react pat")).toBeGreaterThan(0);
    expect(
      scoreSearchMatch("Git Undo", "git reset", [
        "command",
        "git reset --soft HEAD~1",
      ]),
    ).toBeGreaterThan(0);
  });

  it("matches item type keywords and literal content preview substrings", () => {
    expect(
      scoreSearchMatch("useDebounce", "snippet", ["snippet", "const x = 1"]),
    ).toBeGreaterThan(0);
    expect(
      scoreSearchMatch("Vitest Helper", "vitest", [
        "command",
        "npx vitest run",
      ]),
    ).toBeGreaterThan(0);
    expect(
      scoreSearchMatch("Custom Hook", "test", [
        "snippet",
        "describe('unit test', () => {})",
      ]),
    ).toBeGreaterThan(0);
  });

  it("avoids noisy single-character matches inside content preview", () => {
    expect(
      scoreSearchMatch("Alpha", "z", ["snippet", "zero configuration"]),
    ).toBe(0);
  });
});
