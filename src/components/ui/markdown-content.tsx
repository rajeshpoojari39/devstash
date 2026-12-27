"use client";

import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-100 border-b border-zinc-800 pb-2 mt-4 mb-3 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100 border-b border-zinc-800/70 pb-1.5 mt-4 mb-2.5 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base sm:text-lg font-semibold text-zinc-200 mt-3 mb-2 first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-sm sm:text-base font-semibold text-zinc-200 mt-2.5 mb-1.5 first:mt-0">
      {children}
    </h4>
  ),
  h5: ({ children }) => (
    <h5 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-zinc-400 mt-2 mb-1 first:mt-0">
      {children}
    </h5>
  ),
  h6: ({ children }) => (
    <h6 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mt-2 mb-1 first:mt-0">
      {children}
    </h6>
  ),
  p: ({ children }) => (
    <p className="my-2 leading-relaxed text-zinc-300 last:mb-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-100">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-zinc-200">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors font-medium"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 my-2.5 space-y-1 text-zinc-300">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 my-2.5 space-y-1 text-zinc-300">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-blue-500/60 bg-zinc-900/60 pl-3.5 py-1.5 my-3 italic text-zinc-300 rounded-r">
      {children}
    </blockquote>
  ),
  code: ({ className, children, ...props }) => {
    const isInline =
      !className && typeof children === "string" && !children.includes("\n");
    if (isInline) {
      return (
        <code
          className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/60 text-amber-300 font-mono text-[12px]"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code
        className={cn(
          "block font-mono text-xs text-zinc-200 overflow-x-auto",
          className,
        )}
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="p-3.5 my-3 rounded-md bg-zinc-950/90 border border-zinc-800/80 overflow-x-auto text-zinc-200 font-mono text-xs leading-relaxed">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-zinc-800">
      <table className="w-full text-left border-collapse text-xs sm:text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-zinc-900/90 border-b border-zinc-800 text-zinc-200 font-medium">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
      {children}
    </tbody>
  ),
  tr: ({ children }) => (
    <tr className="hover:bg-zinc-900/40 transition-colors">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 font-semibold text-zinc-200">{children}</th>
  ),
  td: ({ children }) => <td className="px-3 py-2 align-top">{children}</td>,
  hr: () => <hr className="my-4 border-zinc-800" />,
  input: ({ type, checked, disabled, ...props }) => {
    if (type === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled ?? true}
          className="mr-2 rounded border-zinc-700 bg-zinc-900 text-blue-500 focus:ring-0 cursor-default align-middle"
          {...props}
        />
      );
    }
    return <input type={type} {...props} />;
  },
};

export interface MarkdownContentProps {
  content: string;
}

/**
 * Renders GitHub-flavored markdown with DevStash dark-mode typography styles.
 */
export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
      {content}
    </ReactMarkdown>
  );
}
