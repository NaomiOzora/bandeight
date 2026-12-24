"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface EditorialMarkdownProps {
  content: string;
  compact?: boolean;
  className?: string;
}

export function EditorialMarkdown({
  content,
  compact = false,
  className,
}: EditorialMarkdownProps) {
  return (
    <div
      className={cn(
        compact
          ? "space-y-2.5 text-[14.5px] leading-[1.65] text-ink-primary"
          : "reading-prose space-y-4",
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-5 first:mt-0 font-serif text-[19px] font-medium text-ink-primary">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2
              className={cn(
                "font-serif font-medium text-ink-primary first:mt-0",
                compact ? "mt-3 text-[16px]" : "mt-6 text-[18px]"
              )}
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              className={cn(
                "font-serif font-medium text-ink-primary first:mt-0",
                compact ? "mt-2.5 text-[15px]" : "mt-5 text-[16.5px]"
              )}
            >
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-ink-primary">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-5 text-ink-primary marker:text-ink-secondary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-5 text-ink-primary marker:font-mono marker:text-[13px] marker:text-ink-secondary">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-lg border-l-2 border-accent-primary bg-subtle px-4 py-3 text-ink-primary">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-ink-primary">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-ink-primary">{children}</em>
          ),
          code: ({ children }) => (
            <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[13px] text-ink-primary">
              {children}
            </code>
          ),
          hr: () => <hr className="my-5 border-border-subtle" />,
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-lg border border-border-subtle">
              <table className="w-full border-collapse text-left text-[13.5px]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-border-subtle bg-subtle text-ink-secondary">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 font-medium">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-t border-border-subtle px-3 py-2 align-top">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

