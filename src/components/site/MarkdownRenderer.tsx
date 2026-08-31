import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string | null | undefined;
  className?: string;
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  if (!content) return null;

  return (
    <div className={`prose-case-study ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#f59e0b] underline underline-offset-4 hover:text-[#fbbf24] transition-colors"
            />
          ),
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-4 border border-[#232936] rounded-md">
              <table {...props} className="min-w-full divide-y divide-[#232936] text-sm text-left" />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th {...props} className="px-4 py-2 font-semibold text-[#f0f3f6] bg-[#171b24]" />
          ),
          td: ({ node, ...props }) => (
            <td {...props} className="px-4 py-2 border-t border-[#232936] text-[#cbd5e1]" />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
