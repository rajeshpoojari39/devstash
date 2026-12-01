/**
 * Checks whether index `i` in `text` starts a new word or CamelCase segment.
 */
function isWordOrCamelBoundary(text: string, index: number): boolean {
  if (index === 0) return true;
  const prev = text[index - 1];
  const curr = text[index];
  if (/[\s\-_./:]/.test(prev)) {
    return true;
  }
  // CamelCase boundary: lowercase followed by uppercase (e.g. useDebounce -> D)
  if (prev >= "a" && prev <= "z" && curr >= "A" && curr <= "Z") {
    return true;
  }
  return false;
}

/**
 * Performs a boundary- and contiguity-aware fuzzy subsequence match on short labels
 * (e.g. "udeb" -> "useDebounce", "rp" -> "React Patterns").
 * Avoids scattered cross-word noise like "test" matching "Authentication Setup".
 */
function scoreBoundaryFuzzyMatch(label: string, queryLower: string): number {
  if (!queryLower || queryLower.length > label.length) {
    return 0;
  }

  const labelLower = label.toLowerCase();
  const memo = new Map<string, number>();

  function dfs(labelIdx: number, queryIdx: number, prevMatchIdx: number): number {
    if (queryIdx === queryLower.length) {
      return 1;
    }
    if (labelIdx >= labelLower.length) {
      return 0;
    }

    const key = `${labelIdx},${queryIdx},${prevMatchIdx}`;
    const cached = memo.get(key);
    if (cached !== undefined) {
      return cached;
    }

    const targetChar = queryLower[queryIdx];
    let best = 0;

    for (let i = labelIdx; i < labelLower.length; i++) {
      if (labelLower[i] !== targetChar) {
        continue;
      }

      const isConsecutive = prevMatchIdx !== -1 && i === prevMatchIdx + 1;
      const isBoundary = isWordOrCamelBoundary(label, i);

      if (!isConsecutive && !isBoundary) {
        continue;
      }

      const tail = dfs(i + 1, queryIdx + 1, i);
      if (tail > 0) {
        const stepWeight = isConsecutive ? 1 : 0.85;
        const candidate = stepWeight * tail;
        if (candidate > best) {
          best = candidate;
        }
      }
    }

    memo.set(key, best);
    return best;
  }

  const rawScore = dfs(0, 0, -1);
  if (rawScore <= 0) {
    return 0;
  }

  // Keep boundary fuzzy scores ranked below direct substring matches (0.85+)
  return Math.min(0.6, 0.35 + rawScore * 0.25);
}

/**
 * Scores how well a command item matches a user's search query.
 * Returns a number between 0 (no match) and 1 (exact match).
 *
 * - Exact / prefix / substring matches on `label` score highest (0.8 - 1.0)
 * - Multi-word token matches across label/type/preview score 0.6 - 0.8
 * - `type` keyword and `contentPreview` use substring matching (requires >= 2 chars for preview)
 * - Fuzzy subsequence matching is restricted to word/CamelCase boundaries on `label`
 */
export function scoreSearchMatch(
  label: string,
  search: string,
  keywords?: string[],
): number {
  const queryLower = search.trim().toLowerCase();
  if (!queryLower) {
    return 1;
  }

  const labelLower = label.toLowerCase();

  if (labelLower === queryLower) {
    return 1;
  }

  if (labelLower.startsWith(queryLower)) {
    return 0.95;
  }

  // Word-prefix match in label (e.g. "pat" -> "React Patterns")
  const words = labelLower.split(/[\s\-_./:]+/).filter(Boolean);
  if (words.some((w) => w.startsWith(queryLower))) {
    return 0.9;
  }

  if (labelLower.includes(queryLower)) {
    return 0.85;
  }

  const typeKeyword = (keywords?.[0] ?? "").trim().toLowerCase();
  const previewText = (keywords?.slice(1).join(" ") ?? "").trim().toLowerCase();
  const combined = [labelLower, typeKeyword, previewText]
    .filter(Boolean)
    .join(" ");

  const tokens = queryLower.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    if (tokens.every((token) => labelLower.includes(token))) {
      return 0.8;
    }
    if (tokens.every((token) => combined.includes(token))) {
      return 0.65;
    }
  }

  if (typeKeyword) {
    if (typeKeyword.startsWith(queryLower)) {
      return 0.7;
    }
    if (queryLower.length >= 2 && typeKeyword.includes(queryLower)) {
      return 0.62;
    }
  }

  if (queryLower.length >= 2 && previewText && previewText.includes(queryLower)) {
    return 0.55;
  }

  return scoreBoundaryFuzzyMatch(label, queryLower);
}
