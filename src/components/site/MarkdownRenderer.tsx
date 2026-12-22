import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string | null | undefined;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Entries typed with "•" are meant as lists, but Markdown only knows "-".
  const markdown = content.replace(/^[ \t]*•[ \t]*/gm, "- ");

  return (
    <div className="prose-case-study">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="link">
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-ink py-2 pr-6 font-semibold">{children}</th>
          ),
          td: ({ children }) => <td className="border-b border-line py-2 pr-6">{children}</td>,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
